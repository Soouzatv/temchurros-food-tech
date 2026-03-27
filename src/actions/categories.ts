"use server";

import { revalidatePath } from "next/cache";

import { slugify } from "@/lib/utils";
import type { ActionState } from "@/features/shared/action-state";
import { fromZodError } from "@/features/shared/action-state";
import { categoryFormSchema } from "@/features/categories/schemas";
import { getServerClient } from "@/lib/supabase/server";
import {
  createCategory,
  updateCategory,
} from "@/services/category-service";
import { resolveWorkspaceAdminContext } from "@/services/auth-service";

type CategoryValues = {
  id?: string;
  name: string;
  slug?: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
};

function normalizeOptionalString(value: FormDataEntryValue | null) {
  const parsed = String(value ?? "").trim();

  return parsed.length > 0 ? parsed : undefined;
}

function mapCategoryErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.toLowerCase().includes("duplicate")) {
    return "Ja existe uma categoria com esse slug na loja.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Nao foi possivel salvar a categoria agora.";
}

export async function upsertCategoryAction(
  _previousState: ActionState<CategoryValues>,
  formData: FormData,
): Promise<ActionState<CategoryValues>> {
  const rawValues: CategoryValues = {
    id: normalizeOptionalString(formData.get("id")),
    name: String(formData.get("name") ?? ""),
    slug: normalizeOptionalString(formData.get("slug")),
    description: normalizeOptionalString(formData.get("description")),
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    isActive: String(formData.get("isActive") ?? "true") === "true",
  };

  const parsed = categoryFormSchema.safeParse(rawValues);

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
    name: parsed.data.name,
    slug: parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.name),
    description: parsed.data.description ?? null,
    display_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive,
  };

  try {
    if (parsed.data.id) {
      await updateCategory(supabase, parsed.data.id, admin.store.id, payload);
    } else {
      await createCategory(supabase, payload);
    }
  } catch (error) {
    return {
      status: "error",
      message: mapCategoryErrorMessage(error),
      values: rawValues,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/produtos");

  return {
    status: "success",
    message: parsed.data.id
      ? "Categoria atualizada com sucesso."
      : "Categoria criada com sucesso.",
  };
}

export async function toggleCategoryStatusAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const categoryId = normalizeOptionalString(formData.get("id"));
  const nextActive = String(formData.get("nextActive") ?? "false") === "true";

  if (!categoryId) {
    return {
      status: "error",
      message: "Categoria invalida para alteracao de status.",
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
    await updateCategory(supabase, categoryId, admin.store.id, {
      is_active: nextActive,
    });
  } catch (error) {
    return {
      status: "error",
      message: mapCategoryErrorMessage(error),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/produtos");

  return {
    status: "success",
    message: nextActive
      ? "Categoria ativada com sucesso."
      : "Categoria desativada com sucesso.",
  };
}
