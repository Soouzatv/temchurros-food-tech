import type { SupabaseClient } from "@supabase/supabase-js";

import type { StoreCommunicationProfile } from "@/features/communications/types";
import type { Database } from "@/lib/supabase/database.types";

type StoreRow = Database["public"]["Tables"]["stores"]["Row"];
type StoreUpdate = Database["public"]["Tables"]["stores"]["Update"];
type StoreSettingsRow = Database["public"]["Tables"]["store_settings"]["Row"];
type StoreSettingsInsert = Database["public"]["Tables"]["store_settings"]["Insert"];
type StoreSettingsUpdate = Database["public"]["Tables"]["store_settings"]["Update"];

export interface StoreSettingsSnapshot extends StoreCommunicationProfile {
  storeId: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  businessHours: string | null;
  minimumOrderAmount: number;
  baseDeliveryFee: number;
  institutionalMessage: string | null;
  checkoutNote: string | null;
  estimatedPrepTimeMinutes: number;
  deliveryRadiusKm: number;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  isOpen: boolean;
  currencyCode: string;
}

export async function getStoreSettingsSnapshot(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<StoreSettingsSnapshot> {
  const [{ data: store, error: storeError }, { data: settings, error: settingsError }] =
    await Promise.all([
      supabase.from("stores").select("*").eq("id", storeId).single(),
      supabase.from("store_settings").select("*").eq("store_id", storeId).maybeSingle(),
    ]);

  if (storeError || !store) {
    throw new Error("Nao foi possivel carregar a loja atual.");
  }

  if (settingsError) {
    throw new Error("Nao foi possivel carregar as configuracoes da loja.");
  }

  return mapStoreSettingsSnapshot(store, settings);
}

function mapStoreSettingsSnapshot(
  store: StoreRow,
  settings: StoreSettingsRow | null,
): StoreSettingsSnapshot {
  return {
    storeId: store.id,
    storeName: store.name,
    storeDisplayName: settings?.display_name ?? store.name,
    logoUrl: settings?.logo_url ?? null,
    faviconUrl: settings?.favicon_url ?? null,
    whatsappNumber: settings?.whatsapp_number ?? store.contact_phone ?? null,
    messageSignature:
      settings?.message_signature ?? settings?.display_name ?? store.name,
    defaultSupportMessage: settings?.default_support_message ?? null,
    defaultDeliveryMessage: settings?.default_delivery_message ?? null,
    businessHours: settings?.business_hours ?? null,
    minimumOrderAmount: settings?.minimum_order_amount ?? 0,
    baseDeliveryFee: settings?.base_delivery_fee ?? 0,
    institutionalMessage: settings?.institutional_message ?? null,
    checkoutNote: settings?.checkout_note ?? null,
    estimatedPrepTimeMinutes: settings?.estimated_prep_time_minutes ?? 12,
    deliveryRadiusKm: settings?.delivery_radius_km ?? 5,
    supportsPickup: settings?.supports_pickup ?? true,
    supportsDelivery: settings?.supports_delivery ?? true,
    isOpen: settings?.is_open ?? true,
    currencyCode: settings?.currency_code ?? store.currency_code,
  };
}

async function syncBaseDeliveryZone(
  supabase: SupabaseClient<Database>,
  storeId: string,
  minimumOrderAmount: number,
  baseDeliveryFee: number,
) {
  const { data: existingZone, error: zoneError } = await supabase
    .from("delivery_zones")
    .select("*")
    .eq("store_id", storeId)
    .order("fee_amount", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (zoneError) {
    throw new Error("Nao foi possivel sincronizar a taxa base de entrega.");
  }

  if (existingZone) {
    const { error: updateZoneError } = await supabase
      .from("delivery_zones")
      .update({
        fee_amount: baseDeliveryFee,
        minimum_order_amount: minimumOrderAmount,
      })
      .eq("id", existingZone.id)
      .eq("store_id", storeId);

    if (updateZoneError) {
      throw new Error("Nao foi possivel atualizar a zona base de entrega.");
    }

    return;
  }

  const { error: createZoneError } = await supabase.from("delivery_zones").insert({
    store_id: storeId,
    name: "Zona base",
    fee_amount: baseDeliveryFee,
    minimum_order_amount: minimumOrderAmount,
    radius_km: 5,
    estimated_delivery_minutes: 30,
    is_active: true,
  });

  if (createZoneError) {
    throw new Error("Nao foi possivel criar a zona base de entrega.");
  }
}

export async function upsertStoreSettingsSnapshot(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    store: StoreUpdate;
    settings: StoreSettingsInsert | StoreSettingsUpdate;
  },
) {
  const { data: store, error: storeError } = await supabase
    .from("stores")
    .update(params.store)
    .eq("id", params.storeId)
    .select("*")
    .single();

  if (storeError || !store) {
    throw new Error("Nao foi possivel salvar os dados principais da loja.");
  }

  const { data: settings, error: settingsError } = await supabase
    .from("store_settings")
    .upsert(
      {
        store_id: params.storeId,
        ...params.settings,
      },
      { onConflict: "store_id" },
    )
    .select("*")
    .single();

  if (settingsError || !settings) {
    throw new Error("Nao foi possivel salvar as configuracoes operacionais da loja.");
  }

  await syncBaseDeliveryZone(
    supabase,
    params.storeId,
    settings.minimum_order_amount,
    settings.base_delivery_fee,
  );

  return mapStoreSettingsSnapshot(store, settings);
}
