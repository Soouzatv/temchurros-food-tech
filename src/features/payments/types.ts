import type { Database, Json } from "@/lib/supabase/database.types";

export type PaymentProviderKey = "mercadopago";
export type PaymentMethodValue = Database["public"]["Enums"]["payment_method"];
export type PaymentStatusValue = Database["public"]["Enums"]["payment_status"];

export interface PixPaymentCreationInput {
  amount: number;
  description: string;
  customerName: string;
  customerEmail: string;
  externalReference: string;
  metadata: Record<string, string>;
  expiresAt?: string;
}

export interface ProviderPixPaymentRecord {
  provider: PaymentProviderKey;
  providerPaymentId: string;
  providerExternalReference: string | null;
  method: PaymentMethodValue;
  status: PaymentStatusValue;
  statusDetail: string | null;
  amount: number;
  currencyCode: string;
  qrCodeBase64: string | null;
  pixCopyPaste: string | null;
  ticketUrl: string | null;
  expiresAt: string | null;
  rawPayload: Json;
}
