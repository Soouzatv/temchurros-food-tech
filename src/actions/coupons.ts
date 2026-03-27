"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/features/shared/action-state";
import { fromZodError } from "@/features/shared/action-state";
import { couponFormSchema } from "@/features/coupons/schemas";
import { getServerClient } from "@/lib/supabase/server";
import { resolveWorkspaceAdminContext } from "@/services/auth-service";
import { createCoupon, updateCoupon } from "@/services/coupon-service";

type CouponValues = {
  id?: string;
  code: string;
  title: string;
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minimumOrderAmount: number;
  usageLimit?: number;
  startsAt?: string;
  endsAt?: string;
  isActive: boolean;
};

function normalizeOptionalString(value: FormDataEntryValue | null) {
  const parsed = String(value ?? "").trim();
  return parsed.length > 0 ? parsed : undefined;
}

function parseDateTime(value?: string) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
}

function mapCouponErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.toLowerCase().includes("duplicate")) {
    return "Ja existe um cupom com esse codigo na loja.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Nao foi possivel salvar o cupom agora.";
}

export async function upsertCouponAction(
  _previousState: ActionState<CouponValues>,
  formData: FormData,
): Promise<ActionState<CouponValues>> {
  const rawValues: CouponValues = {
    id: normalizeOptionalString(formData.get("id")),
    code: String(formData.get("code") ?? "").toUpperCase(),
    title: String(formData.get("title") ?? ""),
    description: normalizeOptionalString(formData.get("description")),
    discountType:
      String(formData.get("discountType") ?? "percentage") === "fixed"
        ? "fixed"
        : "percentage",
    discountValue: Number(formData.get("discountValue") ?? 0),
    minimumOrderAmount: Number(formData.get("minimumOrderAmount") ?? 0),
    usageLimit: Number(formData.get("usageLimit") ?? 0) || undefined,
    startsAt: normalizeOptionalString(formData.get("startsAt")),
    endsAt: normalizeOptionalString(formData.get("endsAt")),
    isActive: String(formData.get("isActive") ?? "true") === "true",
  };

  const parsed = couponFormSchema.safeParse(rawValues);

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
    code: parsed.data.code.toUpperCase(),
    title: parsed.data.title,
    description: parsed.data.description ?? null,
    discount_type: parsed.data.discountType,
    discount_value: parsed.data.discountValue,
    minimum_order_amount: parsed.data.minimumOrderAmount,
    max_discount_amount: null,
    usage_limit: parsed.data.usageLimit ?? null,
    starts_at: parseDateTime(parsed.data.startsAt),
    ends_at: parseDateTime(parsed.data.endsAt),
    is_active: parsed.data.isActive,
  };

  try {
    if (parsed.data.id) {
      await updateCoupon(supabase, parsed.data.id, admin.store.id, payload);
    } else {
      await createCoupon(supabase, payload);
    }
  } catch (error) {
    return {
      status: "error",
      message: mapCouponErrorMessage(error),
      values: rawValues,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/cupons");
  revalidatePath("/checkout");

  return {
    status: "success",
    message: parsed.data.id ? "Cupom atualizado com sucesso." : "Cupom criado com sucesso.",
  };
}

export async function toggleCouponStatusAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const couponId = normalizeOptionalString(formData.get("id"));
  const nextActive = String(formData.get("nextActive") ?? "false") === "true";

  if (!couponId) {
    return {
      status: "error",
      message: "Cupom invalido para alteracao de status.",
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
    await updateCoupon(supabase, couponId, admin.store.id, {
      is_active: nextActive,
    });
  } catch (error) {
    return {
      status: "error",
      message: mapCouponErrorMessage(error),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/cupons");
  revalidatePath("/checkout");

  return {
    status: "success",
    message: nextActive ? "Cupom ativado com sucesso." : "Cupom desativado com sucesso.",
  };
}
