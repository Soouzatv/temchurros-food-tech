"use server";

import { revalidatePath } from "next/cache";

import { getAdminClient } from "@/lib/supabase/admin";
import { syncMercadoPagoPaymentByOrderId } from "@/services/payment-service";

export async function syncOrderPaymentStatusAction(orderId: string) {
  const normalizedOrderId = String(orderId ?? "").trim();

  if (!normalizedOrderId) {
    return {
      status: "error" as const,
      message: "Pedido invalido para sincronizacao de pagamento.",
    };
  }

  try {
    const supabase = getAdminClient();
    const result = await syncMercadoPagoPaymentByOrderId(supabase, normalizedOrderId);

    revalidatePath("/admin");
    revalidatePath("/admin/pedidos");
    revalidatePath("/admin/financeiro");
    revalidatePath(`/acompanhar/${result.orderCode}`);

    return {
      status: "success" as const,
      message: "Status do pagamento sincronizado com o Mercado Pago.",
      paymentStatus: result.payment.status,
    };
  } catch (error) {
    return {
      status: "error" as const,
      message:
        error instanceof Error
          ? error.message
          : "Nao foi possivel sincronizar o pagamento agora.",
    };
  }
}
