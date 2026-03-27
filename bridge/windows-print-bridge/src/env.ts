import fs from "node:fs";
import path from "node:path";

import dotenv from "dotenv";

import type {
  BridgeConfigErrors,
  BridgeEnvDefaults,
  BridgeRuntimeEnv,
  BridgeStoredConfig,
} from "./types";

const DEFAULT_POLL_INTERVAL_MS = 10_000;
const MIN_POLL_INTERVAL_MS = 5_000;

let envLoaded = false;

function loadBridgeEnvFiles() {
  if (envLoaded) {
    return;
  }

  const candidateDirectories = new Set<string>([
    process.cwd(),
    path.dirname(process.execPath),
  ]);

  for (const directory of candidateDirectories) {
    for (const fileName of [".env", ".env.local"]) {
      const filePath = path.join(directory, fileName);

      if (!fs.existsSync(filePath)) {
        continue;
      }

      dotenv.config({
        path: filePath,
        override: false,
      });
    }
  }

  envLoaded = true;
}

export function normalizeServerUrl(value: string | null | undefined) {
  return (value ?? "").trim().replace(/\/+$/, "");
}

export function normalizeSharedToken(value: string | null | undefined) {
  return (value ?? "").trim();
}

export function normalizeStoreSlug(value: string | null | undefined) {
  return (value ?? "").trim();
}

export function normalizePollInterval(
  value: number | string | null | undefined,
  fallback = DEFAULT_POLL_INTERVAL_MS,
) {
  const parsed = typeof value === "number" ? value : Number(value ?? fallback);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.max(MIN_POLL_INTERVAL_MS, Math.round(parsed));
}

export function getBridgeEnvDefaults(): BridgeEnvDefaults {
  loadBridgeEnvFiles();

  return {
    serverUrl: normalizeServerUrl(process.env.PRINT_BRIDGE_SERVER_URL),
    sharedToken: normalizeSharedToken(process.env.PRINT_BRIDGE_SHARED_TOKEN),
    storeSlug: normalizeStoreSlug(process.env.PRINT_BRIDGE_STORE_SLUG),
    pollIntervalMs: normalizePollInterval(process.env.PRINT_BRIDGE_POLL_INTERVAL_MS),
  };
}

export function validateBridgeConfiguration(
  config: Pick<BridgeStoredConfig, "serverUrl" | "sharedToken" | "storeSlug" | "pollIntervalMs">,
): BridgeConfigErrors {
  const errors: BridgeConfigErrors = {};

  if (!config.serverUrl) {
    errors.serverUrl = "Informe a URL publica do servidor.";
  } else {
    try {
      const parsed = new URL(config.serverUrl);

      if (!/^https?:$/.test(parsed.protocol)) {
        errors.serverUrl = "Use uma URL http ou https valida.";
      }
    } catch {
      errors.serverUrl = "Use uma URL valida, por exemplo https://loja.exemplo.com.";
    }
  }

  if (!config.sharedToken) {
    errors.sharedToken = "Informe o token compartilhado da bridge.";
  }

  if (!config.storeSlug) {
    errors.storeSlug = "Informe o slug da loja.";
  }

  if (!Number.isFinite(config.pollIntervalMs) || config.pollIntervalMs < MIN_POLL_INTERVAL_MS) {
    errors.pollIntervalMs = `Use no minimo ${MIN_POLL_INTERVAL_MS / 1000} segundos de intervalo.`;
  }

  return errors;
}

export function buildBridgeRuntimeEnv(config: BridgeStoredConfig): BridgeRuntimeEnv | null {
  const errors = validateBridgeConfiguration(config);

  if (Object.keys(errors).length > 0) {
    return null;
  }

  return {
    serverUrl: normalizeServerUrl(config.serverUrl),
    sharedToken: normalizeSharedToken(config.sharedToken),
    storeSlug: normalizeStoreSlug(config.storeSlug),
    pollIntervalMs: normalizePollInterval(config.pollIntervalMs),
  };
}
