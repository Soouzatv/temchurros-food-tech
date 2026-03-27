import type {
  OrderWhatsAppMessageType,
  StoreCommunicationProfile,
} from "@/features/communications/types";
import {
  getFulfillmentModeLabel,
  getOrderStatusMeta,
  getPaymentStatusMeta,
} from "@/features/orders/utils";
import type { OrderRecord } from "@/features/orders/types";
import { formatCurrency } from "@/lib/utils";

function ensureBrazilCountryCode(digits: string) {
  if (!digits) {
    return "";
  }

  return digits.startsWith("55") ? digits : `55${digits}`;
}

function getAppBaseUrl() {
  return process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.APP_URL?.trim() || null;
}

function normalizeMultilineText(value: string | null | undefined) {
  const normalized = String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");

  return normalized.length > 0 ? normalized : null;
}

function getStoreDisplayName(communication: StoreCommunicationProfile) {
  return communication.storeDisplayName?.trim() || communication.storeName.trim();
}

function getStoreSignature(communication: StoreCommunicationProfile) {
  return (
    normalizeMultilineText(communication.messageSignature) ??
    getStoreDisplayName(communication)
  );
}

function buildTrackingUrl(orderCode: string) {
  const baseUrl = getAppBaseUrl();

  if (!baseUrl) {
    return null;
  }

  try {
    return new URL(`/acompanhar/${orderCode}`, baseUrl).toString();
  } catch {
    return `${baseUrl.replace(/\/$/, "")}/acompanhar/${orderCode}`;
  }
}

function getPrimaryMessage(
  order: OrderRecord,
  communication: StoreCommunicationProfile,
  type: OrderWhatsAppMessageType,
) {
  const storeName = getStoreDisplayName(communication);

  const templates: Record<OrderWhatsAppMessageType, string> = {
    support: `Estamos falando com voce pela operacao da ${storeName} para acompanhar o andamento do seu pedido.`,
    payment_pending:
      "Recebemos seu pedido e o pagamento Pix ainda esta pendente. Assim que a confirmacao cair, liberamos a operacao automaticamente.",
    confirmed:
      "Seu pagamento foi confirmado e o pedido ja foi liberado para a nossa operacao.",
    preparing:
      "Seu pedido esta em preparo agora e nossa equipe esta cuidando da montagem com prioridade.",
    out_for_delivery:
      "Seu pedido saiu para entrega e ja esta no trecho final com o motoboy.",
    delivered:
      `Seu pedido foi entregue. Obrigado por comprar pelo canal proprio da ${storeName}.`,
  };

  if (type === "out_for_delivery" && order.fulfillmentMode !== "delivery") {
    return "Seu pedido esta pronto para retirada e aguardando voce na loja.";
  }

  return templates[type];
}

function getContextualClosing(
  communication: StoreCommunicationProfile,
  type: OrderWhatsAppMessageType,
) {
  if (type === "out_for_delivery" || type === "delivered") {
    return normalizeMultilineText(communication.defaultDeliveryMessage);
  }

  return normalizeMultilineText(communication.defaultSupportMessage);
}

export function buildWhatsAppUrl(phone: string | null | undefined, message: string) {
  const digits = ensureBrazilCountryCode(String(phone ?? "").replace(/\D/g, ""));

  if (!digits) {
    return null;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsAppMessage(params: {
  order: OrderRecord;
  communication: StoreCommunicationProfile;
  type: OrderWhatsAppMessageType;
}) {
  const { order, communication, type } = params;
  const customerName = order.customer?.fullName ?? "cliente";
  const trackingUrl = buildTrackingUrl(order.code);
  const paymentLabel = order.payment ? getPaymentStatusMeta(order.payment.status).label : null;
  const addressLine =
    order.fulfillmentMode === "delivery" && order.address
      ? `Entrega: ${order.address.summary}`
      : `Atendimento: ${getFulfillmentModeLabel(order.fulfillmentMode)}`;

  return [
    `Oi, ${customerName}!`,
    `Pedido ${order.code}`,
    `Status: ${getOrderStatusMeta(order.status).label}`,
    paymentLabel ? `Pagamento: ${paymentLabel}` : null,
    `Total: ${formatCurrency(order.totalAmount)}`,
    trackingUrl ? `Acompanhe: ${trackingUrl}` : null,
    addressLine,
    getPrimaryMessage(order, communication, type),
    getContextualClosing(communication, type),
    getStoreSignature(communication),
  ]
    .filter(Boolean)
    .join("\n");
}
