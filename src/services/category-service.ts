import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

export type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
export type CategoryInsert = Database["public"]["Tables"]["categories"]["Insert"];
export type CategoryUpdate = Database["public"]["Tables"]["categories"]["Update"];

export async function listCategoriesByStore(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", storeId)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Nao foi possivel carregar as categorias da loja.");
  }

  return data;
}

export async function listActiveCategoriesByStore(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Nao foi possivel carregar as categorias ativas da loja.");
  }

  return data;
}

export async function getCategoryById(
  supabase: SupabaseClient<Database>,
  categoryId: string,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", categoryId)
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar a categoria selecionada.");
  }

  return data;
}

export async function createCategory(
  supabase: SupabaseClient<Database>,
  payload: CategoryInsert,
) {
  const { data, error } = await supabase
    .from("categories")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error("Nao foi possivel criar a categoria.");
  }

  return data;
}

export async function updateCategory(
  supabase: SupabaseClient<Database>,
  categoryId: string,
  storeId: string,
  payload: CategoryUpdate,
) {
  const { data, error } = await supabase
    .from("categories")
    .update(payload)
    .eq("id", categoryId)
    .eq("store_id", storeId)
    .select("*")
    .single();

  if (error) {
    throw new Error("Nao foi possivel atualizar a categoria.");
  }

  return data;
}
