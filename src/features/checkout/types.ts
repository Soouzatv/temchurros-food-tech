import type { ActionState } from "@/features/shared/action-state";
import type { StorefrontSettings, StorefrontStore } from "@/features/products/types";
import type { FulfillmentMode } from "@/features/orders/types";

export type CheckoutPaymentMethod = "pix";

export interface CheckoutCartLineInput {
  productId: string;
  quantity: number;
}

export interface CheckoutSubmission {
  customerName: string;
  phone: string;
  email?: string;
  fulfillmentMode: FulfillmentMode;
  paymentMethod?: CheckoutPaymentMethod;
  postalCode?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  reference?: string;
  notes?: string;
  couponCode?: string;
  items: CheckoutCartLineInput[];
}

export type CheckoutActionValues = CheckoutSubmission & Record<string, unknown>;

export interface CheckoutContext {
  store: StorefrontStore;
  settings: StorefrontSettings | null;
  deliveryFeeEstimate: number;
}

export interface CheckoutActionResult extends ActionState<CheckoutActionValues> {
  orderId?: string;
  orderCode?: string;
  totals?: {
    subtotalAmount: number;
    discountAmount: number;
    deliveryFeeAmount: number;
    totalAmount: number;
  };
}
