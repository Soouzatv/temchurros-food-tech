"use server";

import { revalidatePath } from "next/cache";

import type {
  CheckoutActionResult,
  CheckoutActionValues,
  CheckoutSubmission,
} from "@/features/checkout/types";
import type { ActionState } from "@/features/shared/action-state";
import { fromZodError } from "@/features/shared/action-state";
import { siteConfig } from "@/config/site";
import { validateCheckoutSubmission } from "@/features/checkout/schemas";
import { orderStatusOptions } from "@/features/orders/utils";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { createOrderFromCheckout, updateOrderStatus } from "@/services/order-service";

export async function submitCheckoutOrderAction(
  payload: CheckoutSubmission,
): Promise<CheckoutActionResult> {
  const parsed = validateCheckoutSubmission(payload);

  if (!parsed.success) {
    return fromZodError(parsed.error, payload as CheckoutActionValues);
  }

  try {
    const result = await createOrderFromCheckout(siteConfig.storeSlug, parsed.data);

    revalidatePath("/checkout");
    revalidatePath("/admin");
    revalidatePath("/admin/pedidos");
    revalidatePath("/admin/financeiro");
    revalidatePath(`/acompanhar/${result.orderCode}`);

    return {
      status: "success",
      message: "Pedido criado com sucesso. O Pix ja foi gerado e estamos levando voce para o acompanhamento.",
      orderId: result.orderId,
      orderCode: result.orderCode,
      totals: result.totals,
    };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Nao foi possivel finalizar o pedido agora.",
      values: payload as CheckoutActionValues,
    };
  }
}

type OrderStatusActionValues = {
  orderId?: string;
  status?: string;
  note?: string;
};

async function performOrderStatusUpdate(params: {
  orderId: string;
  status: string;
  note?: string;
}) {
  if (!params.orderId) {
    return {
      status: "error" as const,
      message: "Pedido invalido para atualizacao de status.",
    };
  }

  if (!orderStatusOptions.some((option) => option.value === params.status)) {
    return {
      status: "error" as const,
      message: "Selecione um status operacional valido.",
    };
  }

  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();

  await updateOrderStatus(supabase, {
    storeId: admin.store.id,
    orderId: params.orderId,
    nextStatus: params.status as (typeof orderStatusOptions)[number]["value"],
    note: params.note,
    changedByProfileId: admin.profile.id,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/pedidos");

  return {
    status: "success" as const,
    message: "Status do pedido atualizado com sucesso.",
  };
}

export async function updateOrderStatusAction(
  _previousState: ActionState<OrderStatusActionValues>,
  formData: FormData,
): Promise<ActionState<OrderStatusActionValues>> {
  const orderId = String(formData.get("orderId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim() || undefined;

  try {
    return await performOrderStatusUpdate({
      orderId,
      status,
      note,
    });
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Nao foi possivel atualizar o pedido agora.",
      values: {
        orderId,
        status,
        note,
      },
    };
  }

}

export async function quickUpdateOrderStatusAction(input: {
  orderId: string;
  status: string;
  note?: string;
}) {
  try {
    return await performOrderStatusUpdate({
      orderId: input.orderId.trim(),
      status: input.status.trim(),
      note: input.note?.trim() || undefined,
    });
  } catch (error) {
    return {
      status: "error" as const,
      message:
        error instanceof Error
          ? error.message
          : "Nao foi possivel atualizar o pedido agora.",
    };
  }
}
