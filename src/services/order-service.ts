import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { CheckoutSubmission } from "@/features/checkout/types";
import type {
  FulfillmentMode,
  OrderListOptions,
  OrderRecord,
  PaymentStatusValue,
  OrderStatusSummary,
  OrderStatusValue,
} from "@/features/orders/types";
import {
  formatAddressSummary,
  openOrderStatuses,
} from "@/features/orders/utils";
import type { StorefrontSettings, StorefrontStore } from "@/features/products/types";
import { getAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";
import {
  createPixPaymentForOrder,
  getOrderPaymentByOrderId,
} from "@/services/payment-service";

type StoreRow = Database["public"]["Tables"]["stores"]["Row"];
type StoreSettingsRow = Database["public"]["Tables"]["store_settings"]["Row"];
type DeliveryZoneRow = Database["public"]["Tables"]["delivery_zones"]["Row"];
type CustomerRow = Database["public"]["Tables"]["customers"]["Row"];
type AddressRow = Database["public"]["Tables"]["addresses"]["Row"];
type CouponRow = Database["public"]["Tables"]["coupons"]["Row"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
type OrderHistoryRow = Database["public"]["Tables"]["order_status_history"]["Row"];

function mapStore(store: StoreRow): StorefrontStore {
  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    contactEmail: store.contact_email,
    contactPhone: store.contact_phone,
    currencyCode: store.currency_code,
  };
}

function mapSettings(settings: StoreSettingsRow | null): StorefrontSettings | null {
  if (!settings) {
    return null;
  }

  return {
    minimumOrderAmount: settings.minimum_order_amount,
    baseDeliveryFee: settings.base_delivery_fee,
    estimatedPrepTimeMinutes: settings.estimated_prep_time_minutes,
    supportsPickup: settings.supports_pickup,
    supportsDelivery: settings.supports_delivery,
    whatsappNumber: settings.whatsapp_number,
    businessHours: settings.business_hours,
    institutionalMessage: settings.institutional_message,
    isOpen: settings.is_open,
    checkoutNote: settings.checkout_note,
  };
}

async function getStoreBySlug(
  supabase: SupabaseClient<Database>,
  storeSlug: string,
): Promise<StoreRow | null> {
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", storeSlug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar a store solicitada.");
  }

  return data;
}

async function getStoreSettings(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<StoreSettingsRow | null> {
  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar as configuracoes da loja.");
  }

  return data;
}

async function getDefaultDeliveryZone(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<DeliveryZoneRow | null> {
  const { data, error } = await supabase
    .from("delivery_zones")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_active", true)
    .order("fee_amount", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar a taxa operacional de entrega.");
  }

  return data;
}

function unique<T>(values: T[]) {
  return Array.from(new Set(values));
}

function roundAmount(value: number) {
  return Math.round(value * 100) / 100;
}

function getFulfillmentMode(order: OrderRow): FulfillmentMode {
  return order.address_id ? "delivery" : "pickup";
}

function blocksOperationalProgress(paymentStatus: PaymentStatusValue | null | undefined) {
  return Boolean(paymentStatus && paymentStatus !== "paid");
}

async function hydrateOrders(
  supabase: SupabaseClient<Database>,
  orders: OrderRow[],
): Promise<OrderRecord[]> {
  if (orders.length === 0) {
    return [];
  }

  const orderIds = orders.map((order) => order.id);
  const customerIds = unique(
    orders
      .map((order) => order.customer_id)
      .filter((value): value is string => Boolean(value)),
  );
  const addressIds = unique(
    orders
      .map((order) => order.address_id)
      .filter((value): value is string => Boolean(value)),
  );
  const couponIds = unique(
    orders
      .map((order) => order.coupon_id)
      .filter((value): value is string => Boolean(value)),
  );
  const emptyCustomersResult = { data: [] as CustomerRow[], error: null };
  const emptyAddressesResult = {
    data: [] as AddressRow[],
    error: null,
  };
  const emptyCouponsResult = { data: [] as CouponRow[], error: null };

  const [
    customersResult,
    addressesResult,
    couponsResult,
    paymentsResult,
    itemsResult,
    historyResult,
  ] =
    await Promise.all([
      customerIds.length > 0
        ? supabase.from("customers").select("*").in("id", customerIds)
        : Promise.resolve(emptyCustomersResult),
      addressIds.length > 0
        ? supabase.from("addresses").select("*").in("id", addressIds)
        : Promise.resolve(emptyAddressesResult),
      couponIds.length > 0
        ? supabase.from("coupons").select("*").in("id", couponIds)
        : Promise.resolve(emptyCouponsResult),
      supabase.from("payments").select("*").in("order_id", orderIds),
      supabase
        .from("order_items")
        .select("*")
        .in("order_id", orderIds)
        .order("created_at", { ascending: true }),
      supabase
        .from("order_status_history")
        .select("*")
        .in("order_id", orderIds)
        .order("created_at", { ascending: true }),
    ]);

  if (customersResult.error) {
    throw new Error("Nao foi possivel carregar os clientes dos pedidos.");
  }

  if (addressesResult.error) {
    throw new Error("Nao foi possivel carregar os enderecos dos pedidos.");
  }

  if (couponsResult.error) {
    throw new Error("Nao foi possivel carregar os cupons dos pedidos.");
  }

  if (paymentsResult.error) {
    throw new Error("Nao foi possivel carregar os pagamentos dos pedidos.");
  }

  if (itemsResult.error) {
    throw new Error("Nao foi possivel carregar os itens dos pedidos.");
  }

  if (historyResult.error) {
    throw new Error("Nao foi possivel carregar o historico dos pedidos.");
  }

  const customersById = new Map(
    (customersResult.data ?? []).map((customer) => [customer.id, customer]),
  );
  const addressesById = new Map(
    (addressesResult.data ?? []).map((address) => [address.id, address]),
  );
  const couponsById = new Map((couponsResult.data ?? []).map((coupon) => [coupon.id, coupon]));
  const paymentsByOrderId = new Map(
    (paymentsResult.data ?? []).map((payment) => [payment.order_id, payment]),
  );
  const itemsByOrderId = new Map<string, OrderItemRow[]>();
  const historyByOrderId = new Map<string, OrderHistoryRow[]>();

  for (const item of itemsResult.data ?? []) {
    const current = itemsByOrderId.get(item.order_id) ?? [];
    current.push(item);
    itemsByOrderId.set(item.order_id, current);
  }

  for (const entry of historyResult.data ?? []) {
    const current = historyByOrderId.get(entry.order_id) ?? [];
    current.push(entry);
    historyByOrderId.set(entry.order_id, current);
  }

  return orders.map((order) => {
    const customer = order.customer_id ? customersById.get(order.customer_id) : null;
    const address = order.address_id ? addressesById.get(order.address_id) : null;
    const coupon = order.coupon_id ? couponsById.get(order.coupon_id) : null;
    const payment = paymentsByOrderId.get(order.id) ?? null;
    const items = itemsByOrderId.get(order.id) ?? [];
    const history = historyByOrderId.get(order.id) ?? [];

    return {
      id: order.id,
      code: order.code,
      status: order.status,
      channel: order.channel,
      fulfillmentMode: getFulfillmentMode(order),
      notes: order.notes,
      subtotalAmount: order.subtotal_amount,
      discountAmount: order.discount_amount,
      deliveryFeeAmount: order.delivery_fee_amount,
      totalAmount: order.total_amount,
      placedAt: order.placed_at,
      confirmedAt: order.confirmed_at,
      fulfilledAt: order.fulfilled_at,
      cancelledAt: order.cancelled_at,
      printedAt: order.printed_at,
      lastPrintedAt: order.last_printed_at,
      reprintCount: order.reprint_count,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      customer: customer
        ? {
            id: customer.id,
            fullName: customer.full_name,
            phone: customer.phone,
            email: customer.email,
            notes: customer.notes,
          }
        : null,
      address: address
        ? {
            id: address.id,
            label: address.label,
            recipientName: address.recipient_name,
            phone: address.phone,
            street: address.street,
            number: address.number,
            complement: address.complement,
            neighborhood: address.neighborhood,
            city: address.city,
            state: address.state,
            postalCode: address.postal_code,
            latitude: address.latitude,
            longitude: address.longitude,
            summary: formatAddressSummary({
              street: address.street,
              number: address.number,
              complement: address.complement,
              neighborhood: address.neighborhood,
              city: address.city,
              state: address.state,
              postalCode: address.postal_code,
            }),
          }
        : null,
      coupon: coupon
        ? {
            id: coupon.id,
            code: coupon.code,
            title: coupon.title,
          }
        : null,
      payment: payment
        ? {
            id: payment.id,
            provider: payment.provider,
            providerReference: payment.provider_reference,
            providerPaymentId: payment.provider_reference,
            externalReference: payment.external_reference,
            providerExternalReference: payment.external_reference,
            method: payment.method,
            status: payment.status,
            statusDetail: payment.status_detail,
            amount: payment.amount,
            currencyCode: payment.currency_code,
            qrCode: payment.qr_code,
            pixCopyPaste: payment.qr_code,
            qrCodeBase64: payment.qr_code_base64,
            ticketUrl: payment.ticket_url,
            expiresAt: payment.expires_at,
            paidAt: payment.paid_at,
          }
        : null,
      items: items.map((item) => ({
        id: item.id,
        productId: item.product_id,
        productName: item.product_name,
        quantity: item.quantity,
        unitPrice: item.unit_price,
        totalPrice: item.total_price,
        notes: item.notes,
      })),
      history: history.map((entry) => ({
        id: entry.id,
        status: entry.status,
        note: entry.note,
        changedAt: entry.created_at,
        changedByProfileId: entry.changed_by_profile_id,
      })),
    };
  });
}

function createTodayBounds() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

function calculateCouponDiscount(
  coupon: CouponRow,
  subtotalAmount: number,
  deliveryFeeAmount: number,
) {
  if (coupon.discount_type === "percentage") {
    const rawAmount = roundAmount(subtotalAmount * (coupon.discount_value / 100));

    if (coupon.max_discount_amount) {
      return roundAmount(Math.min(rawAmount, coupon.max_discount_amount));
    }

    return rawAmount;
  }

  if (coupon.discount_type === "fixed") {
    return roundAmount(Math.min(subtotalAmount, coupon.discount_value));
  }

  return roundAmount(deliveryFeeAmount);
}

async function resolveCoupon(
  supabase: SupabaseClient<Database>,
  storeId: string,
  couponCode: string | undefined,
  subtotalAmount: number,
  deliveryFeeAmount: number,
) {
  if (!couponCode) {
    return {
      coupon: null,
      discountAmount: 0,
    };
  }

  const { data: coupon, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("store_id", storeId)
    .eq("code", couponCode)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel validar o cupom informado.");
  }

  if (!coupon) {
    throw new Error("O cupom informado nao foi encontrado na loja.");
  }

  const now = Date.now();

  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) {
    throw new Error("Esse cupom ainda nao esta ativo.");
  }

  if (coupon.ends_at && new Date(coupon.ends_at).getTime() < now) {
    throw new Error("Esse cupom expirou e nao pode mais ser usado.");
  }

  if (coupon.usage_limit) {
    const { count, error: usageError } = await supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("store_id", storeId)
      .eq("coupon_id", coupon.id)
      .neq("status", "cancelled");

    if (usageError) {
      throw new Error("Nao foi possivel validar o limite de uso do cupom.");
    }

    if ((count ?? 0) >= coupon.usage_limit) {
      throw new Error("Esse cupom atingiu o limite de uso e nao esta mais disponivel.");
    }
  }

  if (subtotalAmount < coupon.minimum_order_amount) {
    throw new Error(
      `Esse cupom exige pedido minimo de ${coupon.minimum_order_amount.toFixed(2)}.`,
    );
  }

  return {
    coupon,
    discountAmount: calculateCouponDiscount(coupon, subtotalAmount, deliveryFeeAmount),
  };
}

async function upsertCustomer(
  supabase: SupabaseClient<Database>,
  storeId: string,
  payload: Pick<CustomerRow, "full_name" | "phone" | "email">,
) {
  let existingCustomer: CustomerRow | null = null;

  if (payload.phone) {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("store_id", storeId)
      .eq("phone", payload.phone)
      .maybeSingle();

    if (error) {
      throw new Error("Nao foi possivel localizar o cliente pelo telefone.");
    }

    existingCustomer = data;
  }

  if (!existingCustomer && payload.email) {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("store_id", storeId)
      .eq("email", payload.email)
      .maybeSingle();

    if (error) {
      throw new Error("Nao foi possivel localizar o cliente pelo e-mail.");
    }

    existingCustomer = data;
  }

  if (existingCustomer) {
    const { data, error } = await supabase
      .from("customers")
      .update({
        full_name: payload.full_name,
        phone: payload.phone,
        email: payload.email,
        is_active: true,
      })
      .eq("id", existingCustomer.id)
      .eq("store_id", storeId)
      .select("*")
      .single();

    if (error) {
      throw new Error("Nao foi possivel atualizar o cliente do pedido.");
    }

    return data;
  }

  const { data, error } = await supabase
    .from("customers")
    .insert({
      store_id: storeId,
      full_name: payload.full_name,
      phone: payload.phone,
      email: payload.email,
      is_active: true,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error("Nao foi possivel criar o cliente do pedido.");
  }

  return data;
}

async function upsertAddress(
  supabase: SupabaseClient<Database>,
  storeId: string,
  customerId: string,
  input: CheckoutSubmission,
) {
  const { data: existingAddress, error: existingAddressError } = await supabase
    .from("addresses")
    .select("*")
    .eq("store_id", storeId)
    .eq("customer_id", customerId)
    .eq("postal_code", input.postalCode ?? "")
    .eq("street", input.street ?? "")
    .eq("number", input.number ?? "")
    .maybeSingle();

  if (existingAddressError) {
    throw new Error("Nao foi possivel localizar o endereco do cliente.");
  }

  const payload = {
    label: input.reference ?? "Checkout web",
    recipient_name: input.customerName,
    phone: input.phone,
    street: input.street ?? "",
    number: input.number ?? null,
    complement: input.complement ?? null,
    neighborhood: input.neighborhood ?? null,
    city: input.city ?? "",
    state: input.state ?? "",
    postal_code: input.postalCode ?? "",
    is_default: true,
  };

  if (existingAddress) {
    const { data, error } = await supabase
      .from("addresses")
      .update(payload)
      .eq("id", existingAddress.id)
      .eq("store_id", storeId)
      .select("*")
      .single();

    if (error) {
      throw new Error("Nao foi possivel atualizar o endereco do pedido.");
    }

    return data;
  }

  const { data, error } = await supabase
    .from("addresses")
    .insert({
      store_id: storeId,
      customer_id: customerId,
      ...payload,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error("Nao foi possivel criar o endereco do pedido.");
  }

  return data;
}

function buildOrderNotes(input: CheckoutSubmission) {
  const parts = [input.notes];

  if (input.fulfillmentMode === "delivery" && input.reference) {
    parts.push(`Referencia de entrega: ${input.reference}`);
  }

  return parts.filter(Boolean).join(" | ") || null;
}

async function generateOrderCode(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const now = new Date();
    const stamp = [
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
      String(Math.floor(Math.random() * 90) + 10),
    ].join("");
    const candidate = `TC-${stamp}`;

    const { data, error } = await supabase
      .from("orders")
      .select("id")
      .eq("store_id", storeId)
      .eq("code", candidate)
      .maybeSingle();

    if (error) {
      throw new Error("Nao foi possivel gerar o codigo do pedido.");
    }

    if (!data) {
      return candidate;
    }
  }

  throw new Error("Nao foi possivel gerar um codigo unico para o pedido.");
}

export async function getCheckoutContextBySlug(storeSlug: string) {
  const supabase = getAdminClient();
  const store = await getStoreBySlug(supabase, storeSlug);

  if (!store) {
    return null;
  }

  const [settings, defaultDeliveryZone] = await Promise.all([
    getStoreSettings(supabase, store.id),
    getDefaultDeliveryZone(supabase, store.id),
  ]);

  return {
    store: mapStore(store),
    settings: mapSettings(settings),
    deliveryFeeEstimate: defaultDeliveryZone?.fee_amount ?? 0,
  };
}

export async function createOrderFromCheckout(
  storeSlug: string,
  input: CheckoutSubmission,
) {
  if ((input.paymentMethod ?? "pix") !== "pix") {
    throw new Error("No momento, a TemChurros esta operando apenas com Pix online.");
  }

  const supabase = getAdminClient();
  const store = await getStoreBySlug(supabase, storeSlug);

  if (!store) {
    throw new Error("A loja solicitada nao esta disponivel para receber pedidos.");
  }

  const [settings, defaultDeliveryZone] = await Promise.all([
    getStoreSettings(supabase, store.id),
    getDefaultDeliveryZone(supabase, store.id),
  ]);

  if (settings && !settings.is_open) {
    throw new Error("A loja esta fechada no momento e nao esta recebendo pedidos.");
  }

  if (input.fulfillmentMode === "delivery" && settings && !settings.supports_delivery) {
    throw new Error("A loja nao esta operando entregas neste momento.");
  }

  if (input.fulfillmentMode === "pickup" && settings && !settings.supports_pickup) {
    throw new Error("A loja nao esta operando retiradas neste momento.");
  }

  const productIds = unique(input.items.map((item) => item.productId));
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", store.id)
    .eq("is_active", true)
    .in("id", productIds);

  if (productsError) {
    throw new Error("Nao foi possivel validar os produtos do carrinho.");
  }

  if (!products || products.length !== productIds.length) {
    throw new Error(
      "Um ou mais itens do carrinho nao estao mais disponiveis. Revise o carrinho e tente novamente.",
    );
  }

  const productsById = new Map(products.map((product) => [product.id, product]));
  const subtotalAmount = roundAmount(input.items.reduce((total, item) => {
    const product = productsById.get(item.productId);

    if (!product) {
      return total;
    }

    return total + product.base_price * item.quantity;
  }, 0));

  if (settings && subtotalAmount < settings.minimum_order_amount) {
    throw new Error(
      `O pedido minimo atual da loja e ${settings.minimum_order_amount.toFixed(2)}.`,
    );
  }

  const deliveryFeeAmount = roundAmount(
    input.fulfillmentMode === "delivery"
      ? settings?.base_delivery_fee ?? defaultDeliveryZone?.fee_amount ?? 0
      : 0,
  );
  const { coupon, discountAmount: rawDiscountAmount } = await resolveCoupon(
    supabase,
    store.id,
    input.couponCode,
    subtotalAmount,
    deliveryFeeAmount,
  );
  const discountAmount = roundAmount(rawDiscountAmount);
  const totalAmount = roundAmount(
    Math.max(0, subtotalAmount + deliveryFeeAmount - discountAmount),
  );
  const customer = await upsertCustomer(supabase, store.id, {
    full_name: input.customerName,
    phone: input.phone,
    email: input.email ?? null,
  });
  const address =
    input.fulfillmentMode === "delivery"
      ? await upsertAddress(supabase, store.id, customer.id, input)
      : null;
  const orderCode = await generateOrderCode(supabase, store.id);
  const placedAt = new Date().toISOString();
  const orderNotes = buildOrderNotes(input);

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      store_id: store.id,
      customer_id: customer.id,
      address_id: address?.id ?? null,
      coupon_id: coupon?.id ?? null,
      code: orderCode,
      channel: "web",
      status: "pending",
      notes: orderNotes,
      subtotal_amount: subtotalAmount,
      discount_amount: discountAmount,
      delivery_fee_amount: deliveryFeeAmount,
      total_amount: totalAmount,
      placed_at: placedAt,
    })
    .select("*")
    .single();

  if (orderError || !order) {
    throw new Error("Nao foi possivel criar o pedido no Supabase.");
  }

  try {
    const itemPayload = input.items.map((item) => {
      const product = productsById.get(item.productId) as ProductRow;

      return {
        store_id: store.id,
        order_id: order.id,
        product_id: product.id,
        product_name: product.name,
        quantity: item.quantity,
        unit_price: product.base_price,
        total_price: roundAmount(product.base_price * item.quantity),
        notes: null,
      };
    });

    const { error: itemsError } = await supabase.from("order_items").insert(itemPayload);

    if (itemsError) {
      throw new Error("Nao foi possivel gravar os itens do pedido.");
    }

    const statusNote =
      input.fulfillmentMode === "delivery"
        ? "Pedido recebido no checkout web com entrega."
        : "Pedido recebido no checkout web para retirada.";

    const { error: historyError } = await supabase.from("order_status_history").insert({
      store_id: store.id,
      order_id: order.id,
      status: "pending",
      note: statusNote,
    });

    if (historyError) {
      throw new Error("Nao foi possivel registrar o status inicial do pedido.");
    }

    await createPixPaymentForOrder(supabase, {
      storeId: store.id,
      orderId: order.id,
      orderCode,
      amount: totalAmount,
      customerName: customer.full_name,
      customerEmail: customer.email,
    });
  } catch (error) {
    await supabase.from("payments").delete().eq("order_id", order.id);
    await supabase.from("order_status_history").delete().eq("order_id", order.id);
    await supabase.from("order_items").delete().eq("order_id", order.id);
    await supabase.from("orders").delete().eq("id", order.id).eq("store_id", store.id);
    throw error;
  }

  return {
    orderId: order.id,
    orderCode,
    totals: {
      subtotalAmount,
      discountAmount,
      deliveryFeeAmount,
      totalAmount,
    },
  };
}

export async function listOrdersByStore(
  supabase: SupabaseClient<Database>,
  storeId: string,
  options: OrderListOptions = {},
) {
  let allowedOrderIds: string[] | null = null;

  if (options.paymentStatus) {
    const { data: payments, error: paymentsError } = await supabase
      .from("payments")
      .select("order_id")
      .eq("store_id", storeId)
      .eq("status", options.paymentStatus)
      .order("updated_at", { ascending: false })
      .limit(options.limit ?? 24);

    if (paymentsError) {
      throw new Error("Nao foi possivel aplicar o filtro de pagamento.");
    }

    allowedOrderIds = unique((payments ?? []).map((payment) => payment.order_id));

    if (allowedOrderIds.length === 0) {
      return [];
    }
  }

  let query = supabase
    .from("orders")
    .select("*")
    .eq("store_id", storeId)
    .order("placed_at", { ascending: false })
    .limit(options.limit ?? 24);

  if (options.status) {
    query = query.eq("status", options.status);
  }

  if (allowedOrderIds) {
    query = query.in("id", allowedOrderIds);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error("Nao foi possivel carregar os pedidos da loja.");
  }

  return hydrateOrders(supabase, data ?? []);
}

export async function getOrderById(
  supabase: SupabaseClient<Database>,
  orderId: string,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar o pedido selecionado.");
  }

  if (!data) {
    return null;
  }

  const [order] = await hydrateOrders(supabase, [data]);

  return order ?? null;
}

export async function getOrderByCodeForStoreSlug(
  storeSlug: string,
  orderCode: string,
) {
  const supabase = getAdminClient();
  const store = await getStoreBySlug(supabase, storeSlug);

  if (!store) {
    return null;
  }

  const [settings, orderResult] = await Promise.all([
    getStoreSettings(supabase, store.id),
    supabase
      .from("orders")
      .select("*")
      .eq("store_id", store.id)
      .eq("code", orderCode.toUpperCase())
      .maybeSingle(),
  ]);

  if (orderResult.error) {
    throw new Error("Nao foi possivel carregar o pedido solicitado.");
  }

  if (!orderResult.data) {
    return null;
  }

  const [order] = await hydrateOrders(supabase, [orderResult.data]);

  return {
    store: mapStore(store),
    settings: mapSettings(settings),
    order: order ?? null,
  };
}

export async function getOrderStatusSummary(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<OrderStatusSummary> {
  const statuses: OrderStatusValue[] = [
    "pending",
    "confirmed",
    "preparing",
    "ready_for_pickup",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ];

  const countResults = await Promise.all(
    statuses.map((status) =>
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("status", status),
    ),
  );

  const counts = countResults.map((result) => result.count ?? 0);

  return {
    all: counts.reduce((total, current) => total + current, 0),
    pending: counts[0],
    confirmed: counts[1],
    preparing: counts[2],
    readyForPickup: counts[3],
    outForDelivery: counts[4],
    delivered: counts[5],
    cancelled: counts[6],
  };
}

export async function updateOrderStatus(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    orderId: string;
    nextStatus: OrderStatusValue;
    note?: string;
    changedByProfileId?: string;
  },
) {
  const order = await getOrderById(supabase, params.orderId, params.storeId);

  if (!order) {
    throw new Error("Pedido nao encontrado para a loja atual.");
  }

  const payment = await getOrderPaymentByOrderId(supabase, params.orderId, params.storeId);

  if (
    payment?.method === "pix" &&
    blocksOperationalProgress(payment.status) &&
    !["pending", "cancelled"].includes(params.nextStatus)
  ) {
    throw new Error(
      "Pedidos Pix so podem avancar para preparo depois da confirmacao automatica do pagamento.",
    );
  }

  const timestamp = new Date().toISOString();
  const patch: Database["public"]["Tables"]["orders"]["Update"] = {
    status: params.nextStatus,
  };

  if (
    ["confirmed", "preparing", "ready_for_pickup", "out_for_delivery", "delivered"].includes(
      params.nextStatus,
    )
  ) {
    patch.confirmed_at = order.confirmedAt ?? timestamp;
  }

  if (["ready_for_pickup", "delivered"].includes(params.nextStatus)) {
    patch.fulfilled_at = order.fulfilledAt ?? timestamp;
  } else {
    patch.fulfilled_at = null;
  }

  if (params.nextStatus === "cancelled") {
    patch.cancelled_at = timestamp;
  } else {
    patch.cancelled_at = null;
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", params.orderId)
    .eq("store_id", params.storeId);

  if (updateError) {
    throw new Error("Nao foi possivel atualizar o status do pedido.");
  }

  const { error: historyError } = await supabase.from("order_status_history").insert({
    store_id: params.storeId,
    order_id: params.orderId,
    status: params.nextStatus,
    note: params.note ?? null,
    changed_by_profile_id: params.changedByProfileId ?? null,
  });

  if (historyError) {
    throw new Error("Nao foi possivel registrar o historico do pedido.");
  }

  return getOrderById(supabase, params.orderId, params.storeId);
}

export async function getOrdersTodayMetrics(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const { start, end } = createTodayBounds();
  const [pendingResults, todayOrdersResult] = await Promise.all([
    Promise.all(
      openOrderStatuses.map((status) =>
        supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("store_id", storeId)
          .eq("status", status),
      ),
    ),
    supabase
      .from("orders")
      .select("id, total_amount, status")
      .eq("store_id", storeId)
      .gte("placed_at", start)
      .lt("placed_at", end),
  ]);

  if (todayOrdersResult.error) {
    throw new Error("Nao foi possivel calcular os indicadores do dia.");
  }

  const todayOrders = todayOrdersResult.data ?? [];
  const orderIds = todayOrders.map((order) => order.id);
  let billableOrderIds = new Set(
    todayOrders.filter((order) => order.status !== "cancelled").map((order) => order.id),
  );

  if (orderIds.length > 0) {
    const { data: payments, error: paymentsError } = await supabase
      .from("payments")
      .select("order_id, status")
      .eq("store_id", storeId)
      .in("order_id", orderIds);

    if (paymentsError) {
      throw new Error("Nao foi possivel cruzar pedidos com pagamentos do dia.");
    }

    billableOrderIds = new Set(
      (payments ?? [])
        .filter((payment) => ["paid", "authorized"].includes(payment.status))
        .map((payment) => payment.order_id),
    );
  }

  const billableOrders = todayOrders.filter((order) => billableOrderIds.has(order.id));
  const revenueToday = billableOrders.reduce((total, order) => total + order.total_amount, 0);
  const pendingOrders = pendingResults.reduce(
    (total, result) => total + (result.count ?? 0),
    0,
  );

  return {
    totalOrdersToday: todayOrders.length,
    pendingOrders,
    revenueToday,
    averageTicketToday:
      billableOrders.length > 0 ? revenueToday / billableOrders.length : 0,
  };
}
