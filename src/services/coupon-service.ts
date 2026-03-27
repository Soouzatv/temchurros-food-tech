import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

export type CouponRow = Database["public"]["Tables"]["coupons"]["Row"];
export type CouponInsert = Database["public"]["Tables"]["coupons"]["Insert"];
export type CouponUpdate = Database["public"]["Tables"]["coupons"]["Update"];

export interface CouponRowWithStats extends CouponRow {
  redeemed_count: number;
}

export async function listCouponsByStore(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<CouponRowWithStats[]> {
  const { data: coupons, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Nao foi possivel carregar os cupons da loja.");
  }

  if (!coupons || coupons.length === 0) {
    return [];
  }

  const couponIds = coupons.map((coupon) => coupon.id);
  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("coupon_id")
    .eq("store_id", storeId)
    .neq("status", "cancelled")
    .in("coupon_id", couponIds);

  if (ordersError) {
    throw new Error("Nao foi possivel consolidar os usos de cupons.");
  }

  const usageCount = new Map<string, number>();

  for (const order of orders ?? []) {
    if (!order.coupon_id) {
      continue;
    }

    usageCount.set(order.coupon_id, (usageCount.get(order.coupon_id) ?? 0) + 1);
  }

  return coupons.map((coupon) => ({
    ...coupon,
    redeemed_count: usageCount.get(coupon.id) ?? 0,
  }));
}

export async function getCouponById(
  supabase: SupabaseClient<Database>,
  couponId: string,
  storeId: string,
) {
  const coupons = await listCouponsByStore(supabase, storeId);
  return coupons.find((coupon) => coupon.id === couponId) ?? null;
}

export async function createCoupon(
  supabase: SupabaseClient<Database>,
  payload: CouponInsert,
) {
  const { data, error } = await supabase.from("coupons").insert(payload).select("*").single();

  if (error) {
    throw new Error("Nao foi possivel criar o cupom.");
  }

  return data;
}

export async function updateCoupon(
  supabase: SupabaseClient<Database>,
  couponId: string,
  storeId: string,
  payload: CouponUpdate,
) {
  const { data, error } = await supabase
    .from("coupons")
    .update(payload)
    .eq("id", couponId)
    .eq("store_id", storeId)
    .select("*")
    .single();

  if (error) {
    throw new Error("Nao foi possivel atualizar o cupom.");
  }

  return data;
}
