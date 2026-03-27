import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

interface MercadoPagoPayerInput {
  email: string;
  firstName?: string;
  lastName?: string;
}

interface CreatePixPaymentInput {
  amount: number;
  description: string;
  payer: MercadoPagoPayerInput;
  externalReference: string;
  notificationUrl?: string | null;
  expiresAt?: string;
  metadata?: Record<string, string>;
}

export interface MercadoPagoPixPayment {
  id: string;
  externalReference: string | null;
  status: string;
  statusDetail: string | null;
  amount: number;
  qrCode: string | null;
  qrCodeBase64: string | null;
  ticketUrl: string | null;
  expiresAt: string | null;
  raw: Record<string, unknown>;
}

export interface MercadoPagoClientOverrides {
  accessToken?: string | null;
  webhookSecret?: string | null;
  appUrl?: string | null;
  apiBaseUrl?: string | null;
  statementDescriptor?: string | null;
}

function resolveAppUrl(overrides?: MercadoPagoClientOverrides) {
  const appUrl =
    overrides?.appUrl?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.APP_URL?.trim();

  return appUrl ? appUrl.replace(/\/$/, "") : null;
}

function isPrivateIpv4(hostname: string) {
  const fragments = hostname.split(".").map((fragment) => Number(fragment));

  if (fragments.length !== 4 || fragments.some((fragment) => Number.isNaN(fragment))) {
    return false;
  }

  if (fragments[0] === 10 || fragments[0] === 127) {
    return true;
  }

  if (fragments[0] === 192 && fragments[1] === 168) {
    return true;
  }

  return fragments[0] === 172 && fragments[1] >= 16 && fragments[1] <= 31;
}

function isMercadoPagoReachableHostname(hostname: string) {
  const normalized = hostname.trim().toLowerCase();

  if (!normalized) {
    return false;
  }

  if (
    normalized === "localhost" ||
    normalized === "::1" ||
    normalized.endsWith(".local") ||
    normalized.endsWith(".internal")
  ) {
    return false;
  }

  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(normalized)) {
    return !isPrivateIpv4(normalized);
  }

  return true;
}

export function getMercadoPagoPublicAppUrl(overrides?: MercadoPagoClientOverrides) {
  const appUrl = resolveAppUrl(overrides);

  if (!appUrl) {
    return null;
  }

  try {
    const url = new URL(appUrl);

    if (url.protocol !== "https:") {
      return null;
    }

    if (!isMercadoPagoReachableHostname(url.hostname)) {
      return null;
    }

    return appUrl;
  } catch {
    return null;
  }
}

function resolveAccessToken(overrides?: MercadoPagoClientOverrides) {
  const accessToken = overrides?.accessToken?.trim() || process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim();

  if (!accessToken) {
    throw new Error("A variavel MERCADO_PAGO_ACCESS_TOKEN e obrigatoria para a integracao Pix.");
  }

  return accessToken;
}

function resolveWebhookSecret(overrides?: MercadoPagoClientOverrides) {
  const webhookSecret =
    overrides?.webhookSecret?.trim() || process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim();

  if (!webhookSecret) {
    throw new Error("A variavel MERCADO_PAGO_WEBHOOK_SECRET e obrigatoria para o webhook Pix.");
  }

  return webhookSecret;
}

function getMercadoPagoApiBaseUrl(overrides?: MercadoPagoClientOverrides) {
  const overrideValue = overrides?.apiBaseUrl?.trim();
  const envValue = process.env.MERCADO_PAGO_API_BASE_URL?.trim();

  return (overrideValue || envValue || "https://api.mercadopago.com").replace(/\/$/, "");
}

function getStatementDescriptor(overrides?: MercadoPagoClientOverrides) {
  return (
    overrides?.statementDescriptor?.trim() ||
    process.env.MERCADO_PAGO_STATEMENT_DESCRIPTOR?.trim() ||
    undefined
  );
}

function splitFullName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length <= 1) {
    return {
      firstName: parts[0] ?? "Cliente",
      lastName: "TemChurros",
    };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

function parsePixPaymentResponse(payload: Record<string, unknown>): MercadoPagoPixPayment {
  const pointOfInteraction =
    payload.point_of_interaction && typeof payload.point_of_interaction === "object"
      ? (payload.point_of_interaction as Record<string, unknown>)
      : null;
  const transactionData =
    pointOfInteraction?.transaction_data &&
    typeof pointOfInteraction.transaction_data === "object"
      ? (pointOfInteraction.transaction_data as Record<string, unknown>)
      : null;

  return {
    id: String(payload.id),
    externalReference:
      typeof payload.external_reference === "string" ? payload.external_reference : null,
    status: typeof payload.status === "string" ? payload.status : "pending",
    statusDetail:
      typeof payload.status_detail === "string" ? payload.status_detail : null,
    amount:
      typeof payload.transaction_amount === "number"
        ? payload.transaction_amount
        : Number(payload.transaction_amount ?? 0),
    qrCode: typeof transactionData?.qr_code === "string" ? transactionData.qr_code : null,
    qrCodeBase64:
      typeof transactionData?.qr_code_base64 === "string"
        ? transactionData.qr_code_base64
        : null,
    ticketUrl:
      typeof transactionData?.ticket_url === "string" ? transactionData.ticket_url : null,
    expiresAt:
      typeof payload.date_of_expiration === "string" ? payload.date_of_expiration : null,
    raw: payload,
  };
}

async function mercadoPagoFetch<TResponse>(
  path: string,
  init?: RequestInit,
  overrides?: MercadoPagoClientOverrides,
): Promise<TResponse> {
  const response = await fetch(`${getMercadoPagoApiBaseUrl(overrides)}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${resolveAccessToken(overrides)}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

  if (!response.ok) {
    const cause =
      payload && typeof payload.message === "string"
        ? payload.message
        : "Resposta invalida do Mercado Pago.";

    throw new Error(`Falha ao falar com o Mercado Pago: ${cause}`);
  }

  return payload as TResponse;
}

export function getMercadoPagoWebhookUrl(overrides?: MercadoPagoClientOverrides) {
  const appUrl = getMercadoPagoPublicAppUrl(overrides);

  if (!appUrl) {
    return null;
  }

  return `${appUrl}/api/webhooks/payment?source_news=webhooks`;
}

export function buildFallbackPayerEmail(orderCode: string) {
  return `checkout+${orderCode.toLowerCase()}@temchurros.com`;
}

export async function createMercadoPagoPixPayment(
  input: CreatePixPaymentInput,
  overrides?: MercadoPagoClientOverrides,
): Promise<MercadoPagoPixPayment> {
  const payload = {
    transaction_amount: Number(input.amount.toFixed(2)),
    description: input.description,
    payment_method_id: "pix",
    ...(input.notificationUrl ? { notification_url: input.notificationUrl } : {}),
    external_reference: input.externalReference,
    date_of_expiration: input.expiresAt,
    statement_descriptor: getStatementDescriptor(overrides),
    payer: {
      email: input.payer.email,
      first_name: input.payer.firstName,
      last_name: input.payer.lastName,
    },
    metadata: input.metadata,
  };

  const response = await mercadoPagoFetch<Record<string, unknown>>("/v1/payments", {
    method: "POST",
    headers: {
      "X-Idempotency-Key": input.externalReference,
    },
    body: JSON.stringify(payload),
  }, overrides);

  return parsePixPaymentResponse(response);
}

export async function getMercadoPagoPayment(paymentId: string) {
  const response = await mercadoPagoFetch<Record<string, unknown>>(
    `/v1/payments/${paymentId}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    undefined,
  );

  return parsePixPaymentResponse(response);
}

export async function getMercadoPagoPaymentWithConfig(
  paymentId: string,
  overrides?: MercadoPagoClientOverrides,
) {
  const response = await mercadoPagoFetch<Record<string, unknown>>(
    `/v1/payments/${paymentId}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    overrides,
  );

  return parsePixPaymentResponse(response);
}

export async function validateMercadoPagoAccessToken(
  overrides?: MercadoPagoClientOverrides,
) {
  const payload = await mercadoPagoFetch<Record<string, unknown>>(
    "/users/me",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    overrides,
  );

  return {
    id: String(payload.id ?? ""),
    nickname: typeof payload.nickname === "string" ? payload.nickname : null,
    email: typeof payload.email === "string" ? payload.email : null,
  };
}

function parseSignatureHeader(signatureHeader: string | null) {
  if (!signatureHeader) {
    return null;
  }

  const fragments = signatureHeader.split(",").map((entry) => entry.trim());
  const values = new Map<string, string>();

  for (const fragment of fragments) {
    const [key, value] = fragment.split("=");

    if (key && value) {
      values.set(key, value);
    }
  }

  const ts = values.get("ts");
  const v1 = values.get("v1");

  if (!ts || !v1) {
    return null;
  }

  return { ts, v1 };
}

export function verifyMercadoPagoWebhookSignature(input: {
  signatureHeader: string | null;
  requestIdHeader: string | null;
  dataId: string | null;
}) {
  const signature = parseSignatureHeader(input.signatureHeader);

  if (!signature || !input.requestIdHeader) {
    return false;
  }

  const normalizedId = input.dataId ? input.dataId.toLowerCase() : null;
  const manifest = [
    normalizedId ? `id:${normalizedId};` : null,
    `request-id:${input.requestIdHeader};`,
    `ts:${signature.ts};`,
  ]
    .filter(Boolean)
    .join("");

  const webhookSecret = resolveWebhookSecret();
  const digest = createHmac("sha256", webhookSecret)
    .update(manifest)
    .digest("hex");

  if (digest.length !== signature.v1.length) {
    return false;
  }

  return timingSafeEqual(Buffer.from(digest), Buffer.from(signature.v1));
}

export function buildMercadoPagoPayer(fullName: string, email: string) {
  const names = splitFullName(fullName);

  return {
    email,
    firstName: names.firstName,
    lastName: names.lastName,
  };
}
