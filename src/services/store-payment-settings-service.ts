import "server-only";

import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";

import { getMercadoPagoWebhookUrl } from "@/lib/payments/mercado-pago";
import {
  decryptStoreSecret,
  encryptStoreSecret,
  isStoreSecretsEncryptionConfigured,
} from "@/lib/security/store-secrets";
import type { Database } from "@/lib/supabase/database.types";
import { validateMercadoPagoConnection } from "@/services/mercadopago-service";

type StorePaymentSettingsRow =
  Database["public"]["Tables"]["store_payment_settings"]["Row"];

export type StorePaymentCredentialMode = "global" | "store";

interface StorePaymentSettingsLookup {
  row: StorePaymentSettingsRow | null;
  schemaReady: boolean;
}

export interface StoreMercadoPagoRuntimeConfig {
  accessToken: string;
  publicKey: string | null;
  credentialMode: StorePaymentCredentialMode;
  sourceLabel: string;
}

export interface StorePaymentSettingsSnapshot {
  storeId: string;
  provider: "mercadopago";
  schemaReady: boolean;
  pixEnabled: boolean;
  credentialMode: StorePaymentCredentialMode;
  publicKey: string | null;
  publicKeyMasked: string | null;
  hasPublicKey: boolean;
  hasAccessToken: boolean;
  accessTokenMasked: string | null;
  usingGlobalCredentials: boolean;
  canUseStoreCredentials: boolean;
  globalCredentialsConfigured: boolean;
  appUrlReady: boolean;
  webhookReady: boolean;
  webhookUrl: string | null;
  webhookValidated: boolean;
  webhookValidatedAt: string | null;
  lastValidatedAt: string | null;
  lastValidationStatus: "success" | "error" | null;
  lastValidationMessage: string | null;
  lastConfirmedPaymentAt: string | null;
  paidPixCount: number;
  pendingPixCount: number;
  connectionReady: boolean;
  statusLabel: string;
  statusTone: "ready" | "attention" | "pending";
}

function readTrimmedEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

function normalizeValidationStatus(value: string | null | undefined) {
  return value === "success" || value === "error" ? value : null;
}

function maskAccessToken(token: string | null) {
  if (!token) {
    return null;
  }

  const trimmed = token.trim();

  if (trimmed.length <= 8) {
    return "Token salvo";
  }

  const prefix = trimmed.slice(0, Math.min(7, trimmed.length));
  const suffix = trimmed.slice(-4);

  return `${prefix}****${suffix}`;
}

function maskPublicKey(key: string | null) {
  if (!key) {
    return null;
  }

  const trimmed = key.trim();

  if (trimmed.length <= 10) {
    return trimmed;
  }

  return `${trimmed.slice(0, 6)}****${trimmed.slice(-4)}`;
}

function normalizeOptionalText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function resolveDefaultCredentialMode(row: StorePaymentSettingsRow | null) {
  if (row?.credential_mode === "store") {
    return "store";
  }

  return "global";
}

function isStorePaymentSettingsSchemaMissing(error: PostgrestError | null) {
  if (!error) {
    return false;
  }

  if (error.code === "42P01" || error.code === "PGRST205") {
    return true;
  }

  const message = `${error.message} ${error.details ?? ""} ${error.hint ?? ""}`.toLowerCase();

  return message.includes("store_payment_settings");
}

function getSchemaPendingMessage() {
  return "A atualizacao do banco para pagamentos por loja ainda nao foi aplicada.";
}

async function getStorePaymentSettingsLookup(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<StorePaymentSettingsLookup> {
  const { data, error } = await supabase
    .from("store_payment_settings")
    .select("*")
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    if (isStorePaymentSettingsSchemaMissing(error)) {
      return {
        row: null,
        schemaReady: false,
      };
    }

    throw new Error("Nao foi possivel carregar as configuracoes de pagamento da loja.");
  }

  return {
    row: data,
    schemaReady: true,
  };
}

function buildSnapshot(params: {
  storeId: string;
  lookup: StorePaymentSettingsLookup;
  globalPublicKey: string | null;
  globalAccessToken: string | null;
  lastConfirmedPaymentAt: string | null;
  paidPixCount: number;
  pendingPixCount: number;
}): StorePaymentSettingsSnapshot {
  const {
    storeId,
    lookup,
    globalPublicKey,
    globalAccessToken,
    lastConfirmedPaymentAt,
    paidPixCount,
    pendingPixCount,
  } = params;
  const row = lookup.row;
  const credentialMode = resolveDefaultCredentialMode(row);
  const canUseStoreCredentials =
    lookup.schemaReady && isStoreSecretsEncryptionConfigured();
  const globalCredentialsConfigured = Boolean(globalAccessToken);
  const pixEnabled = row?.pix_enabled ?? globalCredentialsConfigured;
  const usingGlobalCredentials = credentialMode === "global";
  const webhookUrl = getMercadoPagoWebhookUrl();
  const activePublicKey =
    credentialMode === "store"
      ? normalizeOptionalText(row?.public_key)
      : globalPublicKey;
  const hasStoreAccessToken = Boolean(row?.access_token_encrypted);
  const hasAccessToken =
    credentialMode === "store" ? hasStoreAccessToken : globalCredentialsConfigured;
  const connectionReady = pixEnabled && hasAccessToken;
  const webhookReady = Boolean(readTrimmedEnv("MERCADO_PAGO_WEBHOOK_SECRET") && webhookUrl);
  const webhookValidated = Boolean(row?.last_webhook_validated_at);

  let statusTone: "ready" | "attention" | "pending" = "pending";
  let statusLabel = "Pix pendente";

  if (!pixEnabled) {
    statusLabel = "Pix desligado";
  } else if (connectionReady && webhookReady && row?.last_validation_status === "success") {
    statusTone = "ready";
    statusLabel = webhookValidated ? "Pix validado" : "Pix conectado";
  } else if (connectionReady || webhookReady || row?.last_validation_status === "error") {
    statusTone = "attention";
    statusLabel = lookup.schemaReady ? "Pix em ajuste" : "Pix ativo pela plataforma";
  }

  return {
    storeId,
    provider: "mercadopago",
    schemaReady: lookup.schemaReady,
    pixEnabled,
    credentialMode,
    publicKey: activePublicKey,
    publicKeyMasked: maskPublicKey(activePublicKey),
    hasPublicKey: Boolean(activePublicKey),
    hasAccessToken,
    accessTokenMasked:
      credentialMode === "store"
        ? maskAccessToken(
            row?.access_token_last4 ? `APP_USR_${row.access_token_last4}` : null,
          )
        : maskAccessToken(globalAccessToken),
    usingGlobalCredentials,
    canUseStoreCredentials,
    globalCredentialsConfigured,
    appUrlReady: Boolean(webhookUrl),
    webhookReady,
    webhookUrl,
    webhookValidated,
    webhookValidatedAt: row?.last_webhook_validated_at ?? null,
    lastValidatedAt: row?.last_validated_at ?? null,
    lastValidationStatus: normalizeValidationStatus(row?.last_validation_status),
    lastValidationMessage:
      row?.last_validation_message ??
      (lookup.schemaReady ? null : getSchemaPendingMessage()),
    lastConfirmedPaymentAt,
    paidPixCount,
    pendingPixCount,
    connectionReady,
    statusLabel,
    statusTone,
  };
}

export async function getStorePaymentSettingsSnapshot(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<StorePaymentSettingsSnapshot> {
  const globalPublicKey = readTrimmedEnv("NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY");
  const globalAccessToken = readTrimmedEnv("MERCADO_PAGO_ACCESS_TOKEN");

  const [lookup, latestPaidPixResult, pendingPixCountResult, paidPixCountResult] =
    await Promise.all([
      getStorePaymentSettingsLookup(supabase, storeId),
      supabase
        .from("payments")
        .select("paid_at")
        .eq("store_id", storeId)
        .eq("provider", "mercadopago")
        .eq("method", "pix")
        .eq("status", "paid")
        .order("paid_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("payments")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("provider", "mercadopago")
        .eq("method", "pix")
        .in("status", ["pending", "authorized"]),
      supabase
        .from("payments")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("provider", "mercadopago")
        .eq("method", "pix")
        .eq("status", "paid"),
    ]);

  return buildSnapshot({
    storeId,
    lookup,
    globalPublicKey,
    globalAccessToken,
    lastConfirmedPaymentAt: latestPaidPixResult.data?.paid_at ?? null,
    paidPixCount: paidPixCountResult.count ?? 0,
    pendingPixCount: pendingPixCountResult.count ?? 0,
  });
}

export async function resolveStoreMercadoPagoRuntimeConfig(
  supabase: SupabaseClient<Database>,
  storeId: string,
  options?: {
    requireActive?: boolean;
  },
): Promise<StoreMercadoPagoRuntimeConfig> {
  const lookup = await getStorePaymentSettingsLookup(supabase, storeId);
  const row = lookup.row;
  const credentialMode = resolveDefaultCredentialMode(row);
  const globalAccessToken = readTrimmedEnv("MERCADO_PAGO_ACCESS_TOKEN");
  const globalPublicKey = readTrimmedEnv("NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY");
  const pixEnabled = row?.pix_enabled ?? Boolean(globalAccessToken);

  if (options?.requireActive !== false && !pixEnabled) {
    throw new Error("O Pix da loja esta desativado no painel administrativo.");
  }

  if (credentialMode === "store") {
    if (!row?.access_token_encrypted) {
      throw new Error("A credencial da loja ainda nao foi concluida no painel.");
    }

    return {
      accessToken: decryptStoreSecret(row.access_token_encrypted),
      publicKey: normalizeOptionalText(row.public_key),
      credentialMode,
      sourceLabel: "Credencial da loja",
    };
  }

  if (!globalAccessToken) {
    if (!lookup.schemaReady) {
      throw new Error(getSchemaPendingMessage());
    }

    throw new Error("A credencial global do Mercado Pago ainda nao foi configurada.");
  }

  return {
    accessToken: globalAccessToken,
    publicKey: globalPublicKey,
    credentialMode,
    sourceLabel: "Credencial da plataforma",
  };
}

export async function upsertStorePaymentSettings(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    pixEnabled: boolean;
    credentialMode: StorePaymentCredentialMode;
    publicKey?: string | null;
    accessToken?: string | null;
  },
) {
  const lookup = await getStorePaymentSettingsLookup(supabase, params.storeId);
  const existing = lookup.row;
  const publicKey = normalizeOptionalText(params.publicKey);
  const accessToken = normalizeOptionalText(params.accessToken);

  if (!lookup.schemaReady) {
    throw new Error(getSchemaPendingMessage());
  }

  if (params.credentialMode === "store" && !isStoreSecretsEncryptionConfigured()) {
    throw new Error(
      "A plataforma ainda nao habilitou o cofre seguro para salvar credenciais por loja.",
    );
  }

  if (
    params.credentialMode === "store" &&
    !accessToken &&
    !existing?.access_token_encrypted
  ) {
    throw new Error("Informe o Access Token da loja para concluir a configuracao.");
  }

  const payload: Database["public"]["Tables"]["store_payment_settings"]["Insert"] = {
    store_id: params.storeId,
    provider: "mercadopago",
    pix_enabled: params.pixEnabled,
    credential_mode: params.credentialMode,
    public_key: publicKey,
    access_token_encrypted:
      accessToken && params.credentialMode === "store"
        ? encryptStoreSecret(accessToken)
        : existing?.access_token_encrypted ?? null,
    access_token_last4:
      accessToken && params.credentialMode === "store"
        ? accessToken.slice(-4)
        : existing?.access_token_last4 ?? null,
    last_validated_at: existing?.last_validated_at ?? null,
    last_validation_status: existing?.last_validation_status ?? null,
    last_validation_message: existing?.last_validation_message ?? null,
    last_webhook_validated_at: existing?.last_webhook_validated_at ?? null,
  };

  const { error } = await supabase.from("store_payment_settings").upsert(payload, {
    onConflict: "store_id",
  });

  if (error) {
    throw new Error("Nao foi possivel salvar as configuracoes de pagamento da loja.");
  }
}

export async function validateStorePaymentSettingsConnection(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const lookup = await getStorePaymentSettingsLookup(supabase, storeId);
  const existing = lookup.row;

  if (!lookup.schemaReady) {
    throw new Error(getSchemaPendingMessage());
  }

  const runtimeConfig = await resolveStoreMercadoPagoRuntimeConfig(supabase, storeId, {
    requireActive: false,
  });
  const validation = await validateMercadoPagoConnection(runtimeConfig);
  const now = new Date().toISOString();

  const { error } = await supabase.from("store_payment_settings").upsert(
    {
      store_id: storeId,
      provider: "mercadopago",
      pix_enabled: existing?.pix_enabled ?? true,
      credential_mode: runtimeConfig.credentialMode,
      public_key: runtimeConfig.publicKey,
      access_token_encrypted: existing?.access_token_encrypted ?? null,
      access_token_last4: existing?.access_token_last4 ?? null,
      last_webhook_validated_at: existing?.last_webhook_validated_at ?? null,
      last_validated_at: now,
      last_validation_status: "success",
      last_validation_message: validation.message,
    },
    { onConflict: "store_id" },
  );

  if (error) {
    throw new Error("A conexao foi validada, mas o resultado nao pode ser salvo.");
  }

  return validation;
}

export async function registerStorePaymentValidationFailure(
  supabase: SupabaseClient<Database>,
  storeId: string,
  message: string,
) {
  const lookup = await getStorePaymentSettingsLookup(supabase, storeId);
  const existing = lookup.row;

  if (!lookup.schemaReady) {
    return;
  }

  const { error } = await supabase.from("store_payment_settings").upsert(
    {
      store_id: storeId,
      provider: "mercadopago",
      pix_enabled: existing?.pix_enabled ?? false,
      credential_mode: existing?.credential_mode ?? "global",
      public_key: existing?.public_key ?? null,
      access_token_encrypted: existing?.access_token_encrypted ?? null,
      access_token_last4: existing?.access_token_last4 ?? null,
      last_validated_at: new Date().toISOString(),
      last_validation_status: "error",
      last_validation_message: message,
      last_webhook_validated_at: existing?.last_webhook_validated_at ?? null,
    },
    { onConflict: "store_id" },
  );

  if (error) {
    throw new Error("Nao foi possivel registrar o erro de validacao do Pix.");
  }
}

export async function markStorePaymentWebhookValidated(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const lookup = await getStorePaymentSettingsLookup(supabase, storeId);
  const existing = lookup.row;

  if (!lookup.schemaReady) {
    return;
  }

  const { error } = await supabase.from("store_payment_settings").upsert(
    {
      store_id: storeId,
      provider: "mercadopago",
      pix_enabled: existing?.pix_enabled ?? true,
      credential_mode: existing?.credential_mode ?? "global",
      public_key: existing?.public_key ?? null,
      access_token_encrypted: existing?.access_token_encrypted ?? null,
      access_token_last4: existing?.access_token_last4 ?? null,
      last_validated_at: existing?.last_validated_at ?? null,
      last_validation_status: existing?.last_validation_status ?? null,
      last_validation_message: existing?.last_validation_message ?? null,
      last_webhook_validated_at: new Date().toISOString(),
    },
    { onConflict: "store_id" },
  );

  if (error) {
    throw new Error("Nao foi possivel registrar a validacao automatica do webhook.");
  }
}
