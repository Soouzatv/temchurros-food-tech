import type { Database } from "@/lib/supabase/database.types";

export type OrderStatusValue = Database["public"]["Enums"]["order_status"];
export type OrderChannelValue = Database["public"]["Enums"]["order_channel"];
export type PaymentStatusValue = Database["public"]["Enums"]["payment_status"];
export type PaymentMethodValue = Database["public"]["Enums"]["payment_method"];
export type FulfillmentMode = "delivery" | "pickup";

export interface OrderCustomerSnapshot {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
}

export interface OrderAddressSnapshot {
  id: string;
  label: string | null;
  recipientName: string | null;
  phone: string | null;
  street: string;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string;
  state: string;
  postalCode: string;
  latitude: number | null;
  longitude: number | null;
  summary: string;
}

export interface OrderItemSnapshot {
  id: string;
  productId: string | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes: string | null;
}

export interface OrderStatusEvent {
  id: string;
  status: OrderStatusValue;
  note: string | null;
  changedAt: string;
  changedByProfileId: string | null;
}

export interface OrderCouponSnapshot {
  id: string;
  code: string;
  title: string;
}

export interface OrderPaymentSnapshot {
  id: string;
  provider: string | null;
  providerReference: string | null;
  providerPaymentId: string | null;
  externalReference: string | null;
  providerExternalReference: string | null;
  method: PaymentMethodValue;
  status: PaymentStatusValue;
  statusDetail: string | null;
  amount: number;
  currencyCode: string;
  qrCode: string | null;
  pixCopyPaste: string | null;
  qrCodeBase64: string | null;
  ticketUrl: string | null;
  expiresAt: string | null;
  paidAt: string | null;
}

export interface OrderRecord {
  id: string;
  code: string;
  status: OrderStatusValue;
  channel: OrderChannelValue;
  fulfillmentMode: FulfillmentMode;
  notes: string | null;
  subtotalAmount: number;
  discountAmount: number;
  deliveryFeeAmount: number;
  totalAmount: number;
  placedAt: string;
  confirmedAt: string | null;
  fulfilledAt: string | null;
  cancelledAt: string | null;
  printedAt: string | null;
  lastPrintedAt: string | null;
  reprintCount: number;
  createdAt: string;
  updatedAt: string;
  customer: OrderCustomerSnapshot | null;
  address: OrderAddressSnapshot | null;
  coupon: OrderCouponSnapshot | null;
  payment: OrderPaymentSnapshot | null;
  items: OrderItemSnapshot[];
  history: OrderStatusEvent[];
}

export interface OrderListOptions {
  status?: OrderStatusValue;
  paymentStatus?: PaymentStatusValue;
  limit?: number;
}

export interface OrderStatusSummary {
  all: number;
  pending: number;
  confirmed: number;
  preparing: number;
  readyForPickup: number;
  outForDelivery: number;
  delivered: number;
  cancelled: number;
}
