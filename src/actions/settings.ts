"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/features/shared/action-state";
import { fromZodError } from "@/features/shared/action-state";
import {
  storePaymentSettingsFormSchema,
  storeSettingsFormSchema,
} from "@/features/settings/schemas";
import { getServerClient } from "@/lib/supabase/server";
import { resolveWorkspaceAdminContext } from "@/services/auth-service";
import {
  persistStoreBrandAssetUrl,
  uploadStoreBrandAsset,
  type StoreBrandAssetType,
} from "@/services/store-branding-service";
import { upsertStoreSettingsSnapshot } from "@/services/store-settings-service";
import {
  registerStorePaymentValidationFailure,
  upsertStorePaymentSettings,
  validateStorePaymentSettingsConnection,
} from "@/services/store-payment-settings-service";

type StoreSettingsValues = {
  storeName: string;
  displayName: string;
  logoUrl?: string;
  faviconUrl?: string;
  whatsappNumber: string;
  messageSignature: string;
  businessHours: string;
  minimumOrderAmount: number;
  baseDeliveryFee: number;
  institutionalMessage: string;
  checkoutNote?: string;
  defaultSupportMessage?: string;
  defaultDeliveryMessage?: string;
  estimatedPrepTimeMinutes: number;
  deliveryRadiusKm: number;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  isOpen: boolean;
};

type StorePaymentSettingsValues = {
  pixEnabled: boolean;
  credentialMode: "global" | "store";
  publicKey?: string;
  accessToken?: string;
};

function normalizeOptionalString(value: FormDataEntryValue | null) {
  const parsed = String(value ?? "").trim();

  return parsed.length > 0 ? parsed : undefined;
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function normalizeAssetType(value: FormDataEntryValue | null): StoreBrandAssetType | null {
  const parsed = String(value ?? "").trim();

  return parsed === "logo" || parsed === "favicon" ? parsed : null;
}

export async function upsertStoreSettingsAction(
  _previousState: ActionState<StoreSettingsValues>,
  formData: FormData,
): Promise<ActionState<StoreSettingsValues>> {
  const rawValues: StoreSettingsValues = {
    storeName: String(formData.get("storeName") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
    logoUrl: normalizeOptionalString(formData.get("logoUrl")),
    faviconUrl: normalizeOptionalString(formData.get("faviconUrl")),
    whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
    messageSignature: String(formData.get("messageSignature") ?? ""),
    businessHours: String(formData.get("businessHours") ?? ""),
    minimumOrderAmount: Number(formData.get("minimumOrderAmount") ?? 0),
    baseDeliveryFee: Number(formData.get("baseDeliveryFee") ?? 0),
    institutionalMessage: String(formData.get("institutionalMessage") ?? ""),
    checkoutNote: normalizeOptionalString(formData.get("checkoutNote")),
    defaultSupportMessage: normalizeOptionalString(formData.get("defaultSupportMessage")),
    defaultDeliveryMessage: normalizeOptionalString(formData.get("defaultDeliveryMessage")),
    estimatedPrepTimeMinutes: Number(formData.get("estimatedPrepTimeMinutes") ?? 12),
    deliveryRadiusKm: Number(formData.get("deliveryRadiusKm") ?? 5),
    supportsPickup: String(formData.get("supportsPickup") ?? "true") === "true",
    supportsDelivery: String(formData.get("supportsDelivery") ?? "true") === "true",
    isOpen: String(formData.get("isOpen") ?? "true") === "true",
  };

  const parsed = storeSettingsFormSchema.safeParse(rawValues);

  if (!parsed.success) {
    return fromZodError(parsed.error, rawValues);
  }

  const supabase = await getServerClient();
  const admin = await resolveWorkspaceAdminContext(supabase);

  if (!admin) {
    return {
      status: "error",
      message: "Sua sessao administrativa expirou. Entre novamente.",
    };
  }

  try {
    await upsertStoreSettingsSnapshot(supabase, {
      storeId: admin.store.id,
      store: {
        name: parsed.data.storeName,
        contact_phone: digitsOnly(parsed.data.whatsappNumber),
      },
      settings: {
        minimum_order_amount: parsed.data.minimumOrderAmount,
        base_delivery_fee: parsed.data.baseDeliveryFee,
        whatsapp_number: digitsOnly(parsed.data.whatsappNumber),
        business_hours: normalizeOptionalString(parsed.data.businessHours) ?? null,
        institutional_message:
          normalizeOptionalString(parsed.data.institutionalMessage) ?? null,
        checkout_note: parsed.data.checkoutNote ?? null,
        estimated_prep_time_minutes: parsed.data.estimatedPrepTimeMinutes,
        delivery_radius_km: parsed.data.deliveryRadiusKm,
        supports_pickup: parsed.data.supportsPickup,
        supports_delivery: parsed.data.supportsDelivery,
        is_open: parsed.data.isOpen,
        currency_code: "BRL",
        logo_url: parsed.data.logoUrl ?? null,
        favicon_url: parsed.data.faviconUrl ?? null,
        display_name: parsed.data.displayName,
        message_signature: parsed.data.messageSignature,
        default_support_message: parsed.data.defaultSupportMessage ?? null,
        default_delivery_message: parsed.data.defaultDeliveryMessage ?? null,
      },
    });
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Nao foi possivel salvar as configuracoes da loja.",
      values: rawValues,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/configuracoes");
  revalidatePath("/admin/downloads");
  revalidatePath("/admin/pedidos");
  revalidatePath("/cozinha");
  revalidatePath("/entregas");
  revalidatePath("/checkout");
  revalidatePath("/cardapio");

  return {
    status: "success",
    message: "Configuracoes da loja atualizadas com sucesso.",
  };
}

export async function upsertStorePaymentSettingsAction(
  _previousState: ActionState<StorePaymentSettingsValues>,
  formData: FormData,
): Promise<ActionState<StorePaymentSettingsValues>> {
  const rawValues: StorePaymentSettingsValues = {
    pixEnabled: String(formData.get("pixEnabled") ?? "false") === "true",
    credentialMode:
      String(formData.get("credentialMode") ?? "global") === "store"
        ? "store"
        : "global",
    publicKey: normalizeOptionalString(formData.get("publicKey")),
    accessToken: normalizeOptionalString(formData.get("accessToken")),
  };

  const parsed = storePaymentSettingsFormSchema.safeParse(rawValues);

  if (!parsed.success) {
    return fromZodError(parsed.error, rawValues);
  }

  const supabase = await getServerClient();
  const admin = await resolveWorkspaceAdminContext(supabase);

  if (!admin) {
    return {
      status: "error",
      message: "Sua sessao administrativa expirou. Entre novamente.",
    };
  }

  try {
    await upsertStorePaymentSettings(supabase, {
      storeId: admin.store.id,
      pixEnabled: parsed.data.pixEnabled,
      credentialMode: parsed.data.credentialMode,
      publicKey: parsed.data.publicKey,
      accessToken: parsed.data.accessToken,
    });
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Nao foi possivel salvar as configuracoes de pagamento.",
      values: rawValues,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/configuracoes");
  revalidatePath("/checkout");

  return {
    status: "success",
    message: "Configuracoes de pagamento salvas com sucesso.",
  };
}

export async function validateStorePaymentSettingsAction() {
  const supabase = await getServerClient();
  const admin = await resolveWorkspaceAdminContext(supabase);

  if (!admin) {
    return {
      status: "error" as const,
      message: "Sua sessao administrativa expirou. Entre novamente.",
    };
  }

  try {
    const result = await validateStorePaymentSettingsConnection(supabase, admin.store.id);

    revalidatePath("/admin");
    revalidatePath("/admin/configuracoes");

    return {
      status: "success" as const,
      message: result.message,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Nao foi possivel validar a conexao com o Mercado Pago.";

    try {
      await registerStorePaymentValidationFailure(supabase, admin.store.id, message);
    } catch {
      // noop
    }

    revalidatePath("/admin/configuracoes");

    return {
      status: "error" as const,
      message,
    };
  }
}

export async function uploadStoreBrandAssetAction(formData: FormData) {
  const assetType = normalizeAssetType(formData.get("assetType"));
  const file = formData.get("file");

  if (!assetType) {
    return {
      status: "error" as const,
      message: "Tipo de arquivo invalido.",
    };
  }

  if (!(file instanceof File)) {
    return {
      status: "error" as const,
      message: "Selecione um arquivo antes de enviar.",
    };
  }

  const supabase = await getServerClient();
  const admin = await resolveWorkspaceAdminContext(supabase);

  if (!admin) {
    return {
      status: "error" as const,
      message: "Sua sessao administrativa expirou. Entre novamente.",
    };
  }

  let uploadedUrl = "";

  try {
    const uploaded = await uploadStoreBrandAsset({
      storeId: admin.store.id,
      assetType,
      file,
    });
    uploadedUrl = uploaded.publicUrl;

    await persistStoreBrandAssetUrl(supabase, {
      storeId: admin.store.id,
      assetType,
      publicUrl: uploadedUrl,
    });
  } catch (error) {
    return {
      status: "error" as const,
      message:
        error instanceof Error
          ? error.message
          : "Nao foi possivel enviar o arquivo da loja.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/configuracoes");
  revalidatePath("/cardapio");
  revalidatePath("/checkout");

  return {
    status: "success" as const,
    message:
      assetType === "logo"
        ? "Logo enviada com sucesso."
        : "Favicon enviado com sucesso.",
    url: uploadedUrl,
  };
}
