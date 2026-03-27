import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { app } from "electron";

import {
  normalizePollInterval,
  normalizeServerUrl,
  normalizeSharedToken,
  normalizeStoreSlug,
} from "./env";
import type { BridgeEnvDefaults, BridgeStoredConfig } from "./types";

export function getConfigPath() {
  return path.join(app.getPath("userData"), "bridge-config.json");
}

function createDefaultConfig(defaults: BridgeEnvDefaults): BridgeStoredConfig {
  return {
    bridgeId: randomUUID(),
    serverUrl: defaults.serverUrl,
    sharedToken: defaults.sharedToken,
    storeSlug: defaults.storeSlug,
    pollIntervalMs: defaults.pollIntervalMs,
    selectedPrinterName: null,
    autoStartWithWindows: false,
    autoPrintEnabled: false,
  };
}

function normalizeStoredConfig(
  raw: Partial<BridgeStoredConfig> | null | undefined,
  defaults: BridgeEnvDefaults,
) {
  const base = createDefaultConfig(defaults);

  return {
    bridgeId: raw?.bridgeId || base.bridgeId,
    serverUrl: normalizeServerUrl(raw?.serverUrl ?? base.serverUrl),
    sharedToken: normalizeSharedToken(raw?.sharedToken ?? base.sharedToken),
    storeSlug: normalizeStoreSlug(raw?.storeSlug ?? base.storeSlug),
    pollIntervalMs: normalizePollInterval(raw?.pollIntervalMs ?? base.pollIntervalMs),
    selectedPrinterName: raw?.selectedPrinterName ?? null,
    autoStartWithWindows: raw?.autoStartWithWindows ?? false,
    autoPrintEnabled: raw?.autoPrintEnabled ?? false,
  } satisfies BridgeStoredConfig;
}

export function readStoredConfig(defaults: BridgeEnvDefaults): BridgeStoredConfig {
  const filePath = getConfigPath();

  if (!fs.existsSync(filePath)) {
    return createDefaultConfig(defaults);
  }

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<BridgeStoredConfig>;

    return normalizeStoredConfig(parsed, defaults);
  } catch {
    return createDefaultConfig(defaults);
  }
}

export function writeStoredConfig(config: BridgeStoredConfig) {
  const filePath = getConfigPath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(config, null, 2), "utf8");
}
