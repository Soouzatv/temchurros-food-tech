import type { Database } from "@/lib/supabase/database.types";
import type {
  FulfillmentMode,
  OrderAddressSnapshot,
  OrderChannelValue,
  PaymentMethodValue,
  PaymentStatusValue,
  OrderStatusValue,
} from "@/features/orders/types";

type CouponDiscountType = Database["public"]["Enums"]["coupon_discount_type"];

export const orderStatusOptions: Array<{
  value: OrderStatusValue;
  label: string;
}> = [
  { value: "pending", label: "Pendente" },
  { value: "confirmed", label: "Confirmado" },
  { value: "preparing", label: "Em preparo" },
  { value: "ready_for_pickup", label: "Pronto" },
  { value: "out_for_delivery", label: "Em rota" },
  { value: "delivered", label: "Entregue" },
  { value: "cancelled", label: "Cancelado" },
];

export const openOrderStatuses: OrderStatusValue[] = [
  "pending",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
];

export const paymentStatusOptions: Array<{
  value: PaymentStatusValue;
  label: string;
}> = [
  { value: "pending", label: "Pix pendente" },
  { value: "authorized", label: "Autorizado" },
  { value: "paid", label: "Pago" },
  { value: "failed", label: "Falhou" },
  { value: "cancelled", label: "Cancelado" },
  { value: "refunded", label: "Reembolsado" },
];

export function getAvailableOrderStatusOptions(
  paymentMethod?: PaymentMethodValue | null,
  paymentStatus?: PaymentStatusValue | null,
) {
  const blocksOperationalProgress =
    paymentMethod === "pix" && paymentStatus && paymentStatus !== "paid";

  if (!blocksOperationalProgress) {
    return orderStatusOptions;
  }

  return orderStatusOptions.filter((option) =>
    ["pending", "cancelled"].includes(option.value),
  );
}

export function getOrderStatusMeta(status: OrderStatusValue) {
  const map: Record<OrderStatusValue, { label: string; className: string }> = {
    pending: {
      label: "Pendente",
      className:
        "border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow",
    },
    confirmed: {
      label: "Confirmado",
      className:
        "border-brand-blue/30 bg-brand-blue/12 text-brand-blue dark:bg-brand-blue/25 dark:text-white",
    },
    preparing: {
      label: "Em preparo",
      className:
        "border-brand-orange/35 bg-brand-orange/12 text-brand-orange dark:bg-brand-orange/18 dark:text-brand-orange",
    },
    ready_for_pickup: {
      label: "Pronto",
      className:
        "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300",
    },
    out_for_delivery: {
      label: "Em rota",
      className:
        "border-sky-500/30 bg-sky-500/12 text-sky-700 dark:bg-sky-500/18 dark:text-sky-300",
    },
    delivered: {
      label: "Entregue",
      className:
        "border-zinc-500/30 bg-zinc-500/12 text-zinc-700 dark:bg-zinc-500/18 dark:text-zinc-200",
    },
    cancelled: {
      label: "Cancelado",
      className:
        "border-rose-500/35 bg-rose-500/12 text-rose-700 dark:bg-rose-500/18 dark:text-rose-200",
    },
  };

  return map[status];
}

export function getPaymentStatusMeta(status: PaymentStatusValue) {
  const map: Record<PaymentStatusValue, { label: string; className: string }> = {
    pending: {
      label: "Aguardando Pix",
      className:
        "border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow",
    },
    authorized: {
      label: "Autorizado",
      className:
        "border-brand-blue/30 bg-brand-blue/12 text-brand-blue dark:bg-brand-blue/25 dark:text-white",
    },
    paid: {
      label: "Pago",
      className:
        "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300",
    },
    failed: {
      label: "Falhou",
      className:
        "border-rose-500/35 bg-rose-500/12 text-rose-700 dark:bg-rose-500/18 dark:text-rose-200",
    },
    refunded: {
      label: "Reembolsado",
      className:
        "border-zinc-500/30 bg-zinc-500/12 text-zinc-700 dark:bg-zinc-500/18 dark:text-zinc-200",
    },
    cancelled: {
      label: "Cancelado",
      className:
        "border-zinc-500/30 bg-zinc-500/12 text-zinc-700 dark:bg-zinc-500/18 dark:text-zinc-200",
    },
  };

  return map[status];
}

export function getFulfillmentModeLabel(mode: FulfillmentMode) {
  return mode === "delivery" ? "Entrega" : "Retirada";
}

export function getOrderChannelLabel(channel: OrderChannelValue) {
  const map: Record<OrderChannelValue, string> = {
    web: "Checkout web",
    admin: "Painel admin",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    marketplace: "Marketplace",
    pos: "PDV",
  };

  return map[channel];
}

export function getPaymentMethodLabel(method: PaymentMethodValue) {
  const map: Record<PaymentMethodValue, string> = {
    pix: "Pix",
    credit_card: "Cartao de credito",
    debit_card: "Cartao de debito",
    cash: "Dinheiro",
    voucher: "Voucher",
    wallet: "Carteira",
  };

  return map[method];
}

export function getCouponDiscountTypeLabel(type: CouponDiscountType) {
  const map: Record<CouponDiscountType, string> = {
    percentage: "Percentual",
    fixed: "Valor fixo",
    delivery_free: "Frete gratis",
  };

  return map[type];
}

export function formatPostalCode(postalCode: string | null | undefined) {
  const digits = String(postalCode ?? "").replace(/\D/g, "");

  if (digits.length !== 8) {
    return postalCode ?? "Sem CEP";
  }

  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatPhoneNumber(phone: string | null | undefined) {
  const digits = String(phone ?? "").replace(/\D/g, "");

  if (!digits) {
    return "Sem telefone";
  }

  const localDigits = digits.startsWith("55") && digits.length >= 12 ? digits.slice(2) : digits;

  if (localDigits.length === 11) {
    return `(${localDigits.slice(0, 2)}) ${localDigits.slice(2, 7)}-${localDigits.slice(7)}`;
  }

  if (localDigits.length === 10) {
    return `(${localDigits.slice(0, 2)}) ${localDigits.slice(2, 6)}-${localDigits.slice(6)}`;
  }

  return phone ?? digits;
}

export function formatAddressSummary(
  address:
    | Pick<
        OrderAddressSnapshot,
        | "street"
        | "number"
        | "complement"
        | "neighborhood"
        | "city"
        | "state"
        | "postalCode"
      >
    | null
    | undefined,
) {
  if (!address) {
    return "Retirada na loja";
  }

  const parts = [
    [address.street, address.number].filter(Boolean).join(", "),
    address.complement ?? null,
    address.neighborhood ?? null,
    [address.city, address.state].filter(Boolean).join(" - "),
    formatPostalCode(address.postalCode),
  ].filter(Boolean);

  return parts.join(" - ");
}

export function buildGoogleMapsAddressUrl(address: OrderAddressSnapshot | null | undefined) {
  if (!address) {
    return null;
  }

  if (typeof address.latitude === "number" && typeof address.longitude === "number") {
    return `https://www.google.com/maps/search/?api=1&query=${address.latitude},${address.longitude}`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.summary)}`;
}
