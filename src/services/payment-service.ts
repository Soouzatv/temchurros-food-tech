import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import type { ProviderPixPaymentRecord } from "@/features/payments/types";
import type { OrderPaymentSnapshot } from "@/features/orders/types";
import {
  createMercadoPagoPixCharge,
  getMercadoPagoPixCharge,
} from "@/services/mercadopago-service";
import { resolveStoreMercadoPagoRuntimeConfig } from "@/services/store-payment-settings-service";

type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

function mapPaymentRow(row: PaymentRow): OrderPaymentSnapshot {
  return {
    id: row.id,
    provider: row.provider,
    providerReference: row.provider_reference,
    providerPaymentId: row.provider_reference,
    externalReference: row.external_reference,
    providerExternalReference: row.external_reference,
    method: row.method,
    status: row.status,
    statusDetail: row.status_detail,
    amount: row.amount,
    currencyCode: row.currency_code,
    qrCode: row.qr_code,
    pixCopyPaste: row.qr_code,
    qrCodeBase64: row.qr_code_base64,
    ticketUrl: row.ticket_url,
    expiresAt: row.expires_at,
    paidAt: row.paid_at,
  };
}

function buildPixExpiration() {
  return new Date(Date.now() + 5 * 60 * 1000).toISOString();
}

function buildPaymentUpdate(
  payment: ProviderPixPaymentRecord,
): Database["public"]["Tables"]["payments"]["Update"] {
  return {
    provider: payment.provider,
    provider_reference: payment.providerPaymentId,
    external_reference: payment.providerExternalReference,
    status: payment.status,
    status_detail: payment.statusDetail,
    amount: payment.amount,
    currency_code: payment.currencyCode,
    qr_code: payment.pixCopyPaste,
    qr_code_base64: payment.qrCodeBase64,
    ticket_url: payment.ticketUrl,
    expires_at: payment.expiresAt,
    paid_at: payment.status === "paid" ? new Date().toISOString() : null,
    raw_payload: payment.rawPayload,
    webhook_last_payload: payment.rawPayload,
  };
}

export async function getOrderPaymentByOrderId(
  supabase: SupabaseClient<Database>,
  orderId: string,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", orderId)
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar o pagamento do pedido.");
  }

  return data ? mapPaymentRow(data) : null;
}

export async function createPixPaymentForOrder(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    orderId: string;
    orderCode: string;
    amount: number;
    customerName: string;
    customerEmail?: string | null;
  },
) {
  const payerEmail = params.customerEmail?.trim().toLowerCase();

  if (!payerEmail) {
    throw new Error("Um e-mail valido e obrigatorio para gerar o Pix real.");
  }

  const runtimeConfig = await resolveStoreMercadoPagoRuntimeConfig(
    supabase,
    params.storeId,
  );

  const externalPayment = await createMercadoPagoPixCharge({
    amount: params.amount,
    description: `Pedido ${params.orderCode} - TemChurros Food Tech`,
    customerName: params.customerName,
    customerEmail: payerEmail,
    externalReference: params.orderId,
    expiresAt: buildPixExpiration(),
    metadata: {
      order_id: params.orderId,
      order_code: params.orderCode,
      store_id: params.storeId,
    },
  }, runtimeConfig);

  const { data, error } = await supabase
    .from("payments")
    .upsert(
      {
        store_id: params.storeId,
        order_id: params.orderId,
        method: "pix",
        ...buildPaymentUpdate(externalPayment),
      },
      {
        onConflict: "order_id",
      },
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error("Nao foi possivel salvar o pagamento Pix no banco.");
  }

  console.info("[payments:create_pix]", {
    orderId: params.orderId,
    orderCode: params.orderCode,
    provider: data.provider,
    providerPaymentId: data.provider_reference,
    status: data.status,
  });

  return mapPaymentRow(data);
}

async function upsertPaymentFromProvider(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    orderId: string;
    payment: ProviderPixPaymentRecord;
  },
) {
  const { data, error } = await supabase
    .from("payments")
    .upsert(
      {
        store_id: params.storeId,
        order_id: params.orderId,
        method: "pix",
        ...buildPaymentUpdate(params.payment),
      },
      {
        onConflict: "order_id",
      },
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error("Nao foi possivel sincronizar o pagamento Pix com o banco.");
  }

  return data;
}

async function confirmOrderAfterPayment(
  supabase: SupabaseClient<Database>,
  order: OrderRow,
  payment: PaymentRow,
) {
  if (!["pending", "confirmed"].includes(order.status)) {
    return;
  }

  const timestamp = payment.paid_at ?? new Date().toISOString();
  const { error: updateError } = await supabase
    .from("orders")
    .update({
      status: "confirmed",
      confirmed_at: order.confirmed_at ?? timestamp,
    })
    .eq("id", order.id)
    .eq("store_id", order.store_id);

  if (updateError) {
    throw new Error("Nao foi possivel liberar o pedido apos o pagamento Pix.");
  }

  const { error: historyError } = await supabase.from("order_status_history").insert({
    store_id: order.store_id,
    order_id: order.id,
    status: "confirmed",
    note: "Pagamento Pix aprovado automaticamente pelo Mercado Pago.",
  });

  if (historyError) {
    throw new Error("Nao foi possivel registrar a confirmacao automatica do pagamento.");
  }
}

export async function syncMercadoPagoPaymentById(
  supabase: SupabaseClient<Database>,
  mercadoPagoPaymentId: string,
) {
  console.info("[payments:webhook_sync:start]", {
    provider: "mercadopago",
    providerPaymentId: mercadoPagoPaymentId,
  });

  const { data: localPayment, error: localPaymentError } = await supabase
    .from("payments")
    .select("order_id, store_id")
    .eq("provider", "mercadopago")
    .eq("provider_reference", mercadoPagoPaymentId)
    .maybeSingle();

  if (localPaymentError) {
    throw new Error("Nao foi possivel localizar o pagamento Pix recebido.");
  }

  const runtimeConfig = localPayment
    ? await resolveStoreMercadoPagoRuntimeConfig(supabase, localPayment.store_id, {
        requireActive: false,
      })
    : undefined;
  const externalPayment = await getMercadoPagoPixCharge(
    mercadoPagoPaymentId,
    runtimeConfig,
  );
  const orderId = localPayment?.order_id ?? externalPayment.providerExternalReference;

  if (!orderId) {
    throw new Error("O pagamento recebido nao possui referencia para um pedido local.");
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError) {
    throw new Error("Nao foi possivel localizar o pedido vinculado ao pagamento Pix.");
  }

  if (!order) {
    throw new Error("Pedido local nao encontrado para o pagamento Pix recebido.");
  }

  const paymentRow = await upsertPaymentFromProvider(supabase, {
    storeId: order.store_id,
    orderId: order.id,
    payment: externalPayment,
  });

  if (paymentRow.status === "paid") {
    await confirmOrderAfterPayment(supabase, order, paymentRow);
  }

  console.info("[payments:webhook_sync:done]", {
    orderId: order.id,
    orderCode: order.code,
    paymentStatus: paymentRow.status,
  });

  return {
    orderId: order.id,
    orderCode: order.code,
    storeId: order.store_id,
    payment: mapPaymentRow(paymentRow),
  };
}

export async function syncMercadoPagoPaymentByOrderId(
  supabase: SupabaseClient<Database>,
  orderId: string,
) {
  const { data: payment, error } = await supabase
    .from("payments")
    .select("provider_reference")
    .eq("order_id", orderId)
    .eq("provider", "mercadopago")
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel localizar o pagamento do pedido.");
  }

  if (!payment?.provider_reference) {
    throw new Error("Este pedido ainda nao possui um pagamento Pix sincronizavel.");
  }

  return syncMercadoPagoPaymentById(supabase, payment.provider_reference);
}
