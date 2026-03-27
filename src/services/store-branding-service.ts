import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

export type StoreBrandAssetType = "logo" | "favicon";

const STORE_BRANDING_BUCKET = "store-brand-assets";

const ASSET_RULES: Record<
  StoreBrandAssetType,
  { label: string; maxSizeInBytes: number; mimeTypes: string[] }
> = {
  logo: {
    label: "logo",
    maxSizeInBytes: 3 * 1024 * 1024,
    mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
  },
  favicon: {
    label: "favicon",
    maxSizeInBytes: 1024 * 1024,
    mimeTypes: [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/svg+xml",
      "image/x-icon",
      "image/vnd.microsoft.icon",
    ],
  },
};

function getAssetRule(assetType: StoreBrandAssetType) {
  return ASSET_RULES[assetType];
}

function ensureFile(assetType: StoreBrandAssetType, file: File | null) {
  if (!file || file.size === 0) {
    throw new Error(`Envie um arquivo de ${getAssetRule(assetType).label}.`);
  }

  const rule = getAssetRule(assetType);

  if (!rule.mimeTypes.includes(file.type)) {
    throw new Error(
      `Formato invalido para ${rule.label}. Use PNG, JPG, WEBP${assetType === "favicon" ? ", SVG ou ICO" : " ou SVG"}.`,
    );
  }

  if (file.size > rule.maxSizeInBytes) {
    throw new Error(
      `O arquivo de ${rule.label} excede o limite de ${Math.round(rule.maxSizeInBytes / 1024 / 1024)} MB.`,
    );
  }
}

function getObjectPath(storeId: string, assetType: StoreBrandAssetType) {
  return `stores/${storeId}/branding/${assetType}`;
}

function getVersionedUrl(url: string) {
  return `${url}?v=${Date.now()}`;
}

function getStorageFriendlyMessage(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes("bucket")) {
    return "O armazenamento de imagens da loja ainda nao foi preparado no banco.";
  }

  return "Nao foi possivel enviar o arquivo da loja agora.";
}

export async function uploadStoreBrandAsset(params: {
  storeId: string;
  assetType: StoreBrandAssetType;
  file: File;
}) {
  ensureFile(params.assetType, params.file);

  const admin = getAdminClient();
  const objectPath = getObjectPath(params.storeId, params.assetType);
  const { error } = await admin.storage.from(STORE_BRANDING_BUCKET).upload(objectPath, params.file, {
    upsert: true,
    contentType: params.file.type,
    cacheControl: "3600",
  });

  if (error) {
    throw new Error(getStorageFriendlyMessage(error.message));
  }

  const { data } = admin.storage.from(STORE_BRANDING_BUCKET).getPublicUrl(objectPath);

  return {
    publicUrl: getVersionedUrl(data.publicUrl),
    objectPath,
  };
}

export async function persistStoreBrandAssetUrl(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    assetType: StoreBrandAssetType;
    publicUrl: string;
  },
) {
  const column = params.assetType === "logo" ? "logo_url" : "favicon_url";

  const { error } = await supabase.from("store_settings").upsert(
    {
      store_id: params.storeId,
      [column]: params.publicUrl,
    },
    { onConflict: "store_id" },
  );

  if (error) {
    throw new Error(`Nao foi possivel salvar o ${params.assetType} da loja.`);
  }
}
