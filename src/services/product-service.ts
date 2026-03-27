import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
export type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];

export async function listProductsByStore(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Nao foi possivel carregar os produtos da loja.");
  }

  return data;
}

export async function listActiveProductsByStore(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Nao foi possivel carregar os produtos ativos da loja.");
  }

  return data;
}

export async function getProductById(
  supabase: SupabaseClient<Database>,
  productId: string,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar o produto selecionado.");
  }

  return data;
}

export async function getActiveProductBySlug(
  supabase: SupabaseClient<Database>,
  storeId: string,
  productSlug: string,
) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .eq("slug", productSlug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar o produto publico.");
  }

  return data;
}

export async function createProduct(
  supabase: SupabaseClient<Database>,
  payload: ProductInsert,
) {
  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error("Nao foi possivel criar o produto.");
  }

  return data;
}

export async function updateProduct(
  supabase: SupabaseClient<Database>,
  productId: string,
  storeId: string,
  payload: ProductUpdate,
) {
  const { data, error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", productId)
    .eq("store_id", storeId)
    .select("*")
    .single();

  if (error) {
    throw new Error("Nao foi possivel atualizar o produto.");
  }

  return data;
}
