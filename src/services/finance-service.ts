import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import { getOrdersTodayMetrics } from "@/services/order-service";

type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];

function createTodayBounds() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

function createMonthBounds() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

export interface FinanceOverview {
  revenueToday: number;
  averageTicketToday: number;
  totalOrdersToday: number;
  pendingOrders: number;
  discountsToday: number;
  deliveryFeesToday: number;
  monthRevenue: number;
  paidPaymentsToday: number;
  pendingPaymentsToday: number;
  recentPayments: Array<
    Pick<PaymentRow, "id" | "status" | "method" | "provider" | "amount" | "paid_at"> & {
      orderCode: string | null;
    }
  >;
}

export async function getFinanceOverview(
  supabase: SupabaseClient<Database>,
  storeId: string,
): Promise<FinanceOverview> {
  const { start: todayStart, end: todayEnd } = createTodayBounds();
  const { start: monthStart, end: monthEnd } = createMonthBounds();

  const [
    ordersMetrics,
    todayOrdersResult,
    monthOrdersResult,
    recentPaymentsResult,
    paidPaymentsTodayResult,
    pendingPaymentsTodayResult,
  ] = await Promise.all([
    getOrdersTodayMetrics(supabase, storeId),
    supabase
      .from("orders")
      .select("id, code, discount_amount, delivery_fee_amount, total_amount, status")
      .eq("store_id", storeId)
      .gte("placed_at", todayStart)
      .lt("placed_at", todayEnd),
    supabase
      .from("orders")
      .select("total_amount, status")
      .eq("store_id", storeId)
      .gte("placed_at", monthStart)
      .lt("placed_at", monthEnd),
    supabase
      .from("payments")
      .select("id, order_id, status, method, provider, amount, paid_at")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("payments")
      .select("amount")
      .eq("store_id", storeId)
      .eq("status", "paid")
      .gte("created_at", todayStart)
      .lt("created_at", todayEnd),
    supabase
      .from("payments")
      .select("id")
      .eq("store_id", storeId)
      .in("status", ["pending", "authorized"])
      .gte("created_at", todayStart)
      .lt("created_at", todayEnd),
  ]);

  if (todayOrdersResult.error) {
    throw new Error("Nao foi possivel carregar os pedidos financeiros do dia.");
  }

  if (monthOrdersResult.error) {
    throw new Error("Nao foi possivel carregar os pedidos financeiros do mes.");
  }

  if (recentPaymentsResult.error) {
    throw new Error("Nao foi possivel carregar os pagamentos recentes.");
  }

  if (paidPaymentsTodayResult.error) {
    throw new Error("Nao foi possivel calcular os pagamentos liquidados hoje.");
  }

  if (pendingPaymentsTodayResult.error) {
    throw new Error("Nao foi possivel calcular os pagamentos pendentes hoje.");
  }

  const todayOrders = todayOrdersResult.data ?? [];
  const monthOrders = monthOrdersResult.data ?? [];
  const recentPayments = recentPaymentsResult.data ?? [];
  const recentOrderIds = recentPayments
    .map((payment) => payment.order_id)
    .filter((value): value is string => Boolean(value));

  const recentOrdersLookup =
    recentOrderIds.length > 0
      ? await supabase
          .from("orders")
          .select("id, code")
          .in("id", recentOrderIds)
      : { data: [], error: null };

  if (recentOrdersLookup.error) {
    throw new Error("Nao foi possivel relacionar pagamentos aos pedidos.");
  }

  const orderCodeMap = new Map(
    (recentOrdersLookup.data ?? []).map((order) => [order.id, order.code]),
  );

  return {
    revenueToday: ordersMetrics.revenueToday,
    averageTicketToday: ordersMetrics.averageTicketToday,
    totalOrdersToday: ordersMetrics.totalOrdersToday,
    pendingOrders: ordersMetrics.pendingOrders,
    discountsToday: todayOrders.reduce(
      (total, order) => total + (order.status === "cancelled" ? 0 : order.discount_amount),
      0,
    ),
    deliveryFeesToday: todayOrders.reduce(
      (total, order) => total + (order.status === "cancelled" ? 0 : order.delivery_fee_amount),
      0,
    ),
    monthRevenue: monthOrders.reduce(
      (total, order) => total + (order.status === "cancelled" ? 0 : order.total_amount),
      0,
    ),
    paidPaymentsToday: (paidPaymentsTodayResult.data ?? []).reduce(
      (total, payment) => total + payment.amount,
      0,
    ),
    pendingPaymentsToday: (pendingPaymentsTodayResult.data ?? []).length,
    recentPayments: recentPayments.map((payment) => ({
      ...payment,
      orderCode: payment.order_id ? orderCodeMap.get(payment.order_id) ?? null : null,
    })),
  };
}
