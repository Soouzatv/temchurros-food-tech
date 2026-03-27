export type OrderWhatsAppMessageType =
  | "support"
  | "payment_pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered";

export interface StoreCommunicationProfile {
  storeName: string;
  storeDisplayName: string;
  whatsappNumber: string | null;
  messageSignature: string | null;
  defaultSupportMessage: string | null;
  defaultDeliveryMessage: string | null;
}
