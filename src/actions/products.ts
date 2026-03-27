"use server";

import { revalidatePath } from "next/cache";

import { slugify } from "@/lib/utils";
import type { ActionState } from "@/features/shared/action-state";
import { fromZodError } from "@/features/shared/action-state";
import { productFormSchema } from "@/features/products/schemas";
import { getServerClient } from "@/lib/supabase/server";
import {
  createProduct,
  updateProduct,
} from "@/services/product-service";
import { resolveWorkspaceAdminContext } from "@/services/auth-service";

type ProductValues = {
  id?: string;
  categoryId: string;
  name: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  imageUrl?: string;
  price: number;
  prepTimeMinutes?: number;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
};

function normalizeOptionalString(value: FormDataEntryValue | null) {
  const parsed = String(value ?? "").trim();

  return parsed.length > 0 ? parsed : undefined;
}

function mapProductErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.toLowerCase().includes("duplicate")) {
    return "Ja existe um produto com esse slug na loja.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Nao foi possivel salvar o produto agora.";
}

export async function upsertProductAction(
  _previousState: ActionState<ProductValues>,
  formData: FormData,
): Promise<ActionState<ProductValues>> {
  const rawValues: ProductValues = {
    id: normalizeOptionalString(formData.get("id")),
    categoryId: String(formData.get("categoryId") ?? ""),
    name: String(formData.get("name") ?? ""),
    slug: normalizeOptionalString(formData.get("slug")),
    shortDescription: normalizeOptionalString(formData.get("shortDescription")),
    description: normalizeOptionalString(formData.get("description")),
    imageUrl: normalizeOptionalString(formData.get("imageUrl")),
    price: Number(formData.get("price") ?? 0),
    prepTimeMinutes: Number(formData.get("prepTimeMinutes") ?? 0) || undefined,
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    isFeatured: String(formData.get("isFeatured") ?? "false") === "true",
    isActive: String(formData.get("isActive") ?? "true") === "true",
  };

  const parsed = productFormSchema.safeParse(rawValues);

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

  const payload = {
    store_id: admin.store.id,
    category_id: parsed.data.categoryId,
    name: parsed.data.name,
    slug: parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.name),
    short_description: parsed.data.shortDescription ?? null,
    description: parsed.data.description ?? null,
    image_url: parsed.data.imageUrl ?? null,
    base_price: parsed.data.price,
    prep_time_minutes: parsed.data.prepTimeMinutes ?? null,
    display_order: parsed.data.sortOrder,
    is_featured: parsed.data.isFeatured,
    is_active: parsed.data.isActive,
  };

  try {
    if (parsed.data.id) {
      await updateProduct(supabase, parsed.data.id, admin.store.id, payload);
    } else {
      await createProduct(supabase, payload);
    }
  } catch (error) {
    return {
      status: "error",
      message: mapProductErrorMessage(error),
      values: rawValues,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/produtos");
  revalidatePath("/admin/categorias");

  return {
    status: "success",
    message: parsed.data.id
      ? "Produto atualizado com sucesso."
      : "Produto criado com sucesso.",
  };
}

export async function toggleProductStatusAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const productId = normalizeOptionalString(formData.get("id"));
  const nextActive = String(formData.get("nextActive") ?? "false") === "true";

  if (!productId) {
    return {
      status: "error",
      message: "Produto invalido para alteracao de status.",
    };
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
    await updateProduct(supabase, productId, admin.store.id, {
      is_active: nextActive,
    });
  } catch (error) {
    return {
      status: "error",
      message: mapProductErrorMessage(error),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/produtos");

  return {
    status: "success",
    message: nextActive
      ? "Produto ativado com sucesso."
      : "Produto desativado com sucesso.",
  };
}
