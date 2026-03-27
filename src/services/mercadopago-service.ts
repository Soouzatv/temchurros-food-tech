import "server-only";

import type { Json } from "@/lib/supabase/database.types";
import {
  buildMercadoPagoPayer,
  createMercadoPagoPixPayment,
  getMercadoPagoPayment,
  getMercadoPagoPaymentWithConfig,
  getMercadoPagoPublicAppUrl,
  getMercadoPagoWebhookUrl,
  type MercadoPagoClientOverrides,
  validateMercadoPagoAccessToken,
  verifyMercadoPagoWebhookSignature,
} from "@/lib/payments/mercado-pago";
import type {
  PaymentStatusValue,
  PixPaymentCreationInput,
  ProviderPixPaymentRecord,
} from "@/features/payments/types";

function mapMercadoPagoStatus(status: string): PaymentStatusValue {
  const normalized = status.toLowerCase();

  switch (normalized) {
    case "approved":
      return "paid";
    case "authorized":
      return "authorized";
    case "refunded":
    case "charged_back":
      return "refunded";
    case "cancelled":
      return "cancelled";
    case "rejected":
      return "failed";
    default:
      return "pending";
  }
}

function mapMercadoPagoPayment(
  payload: Awaited<ReturnType<typeof getMercadoPagoPayment>>,
): ProviderPixPaymentRecord {
  return {
    provider: "mercadopago",
    providerPaymentId: payload.id,
    providerExternalReference: payload.externalReference,
    method: "pix",
    status: mapMercadoPagoStatus(payload.status),
    statusDetail: payload.statusDetail,
    amount: payload.amount,
    currencyCode: "BRL",
    qrCodeBase64: payload.qrCodeBase64,
    pixCopyPaste: payload.qrCode,
    ticketUrl: payload.ticketUrl,
    expiresAt: payload.expiresAt,
    rawPayload: payload.raw as Json,
  };
}

export function getMercadoPagoWebhookEndpoint() {
  return getMercadoPagoWebhookUrl();
}

export function hasMercadoPagoPublicWebhookSupport(
  config?: MercadoPagoClientOverrides,
) {
  return Boolean(getMercadoPagoPublicAppUrl(config));
}

export function validateMercadoPagoWebhook(input: {
  signatureHeader: string | null;
  requestIdHeader: string | null;
  dataId: string | null;
}) {
  return verifyMercadoPagoWebhookSignature(input);
}

export async function createMercadoPagoPixCharge(
  input: PixPaymentCreationInput,
  config?: MercadoPagoClientOverrides,
): Promise<ProviderPixPaymentRecord> {
  const providerPayment = await createMercadoPagoPixPayment({
    amount: input.amount,
    description: input.description,
    payer: buildMercadoPagoPayer(input.customerName, input.customerEmail),
    externalReference: input.externalReference,
    notificationUrl: getMercadoPagoWebhookUrl(config),
    expiresAt: input.expiresAt,
    metadata: input.metadata,
  }, config);

  return mapMercadoPagoPayment(providerPayment);
}

export async function getMercadoPagoPixCharge(
  providerPaymentId: string,
  config?: MercadoPagoClientOverrides,
): Promise<ProviderPixPaymentRecord> {
  const providerPayment = config
    ? await getMercadoPagoPaymentWithConfig(providerPaymentId, config)
    : await getMercadoPagoPayment(providerPaymentId);
  return mapMercadoPagoPayment(providerPayment);
}

export async function validateMercadoPagoConnection(
  config?: MercadoPagoClientOverrides,
) {
  const account = await validateMercadoPagoAccessToken(config);

  return {
    ok: true,
    message: account.nickname
      ? `Conta Mercado Pago conectada: ${account.nickname}.`
      : "Conta Mercado Pago validada com sucesso.",
  };
}
