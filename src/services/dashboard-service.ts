import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import { getOrdersTodayMetrics, listOrdersByStore } from "@/services/order-service";

export async function getAdminDashboardSummary(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const [
    { count: categories },
    { count: activeCategories },
    { count: products },
    { count: featuredProducts },
    ordersMetrics,
    recentOrders,
  ] = await Promise.all([
      supabase
        .from("categories")
        .select("*", { count: "exact", head: true })
        .eq("store_id", storeId),
      supabase
        .from("categories")
        .select("*", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("is_active", true),
      supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("store_id", storeId),
      supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("is_featured", true),
      getOrdersTodayMetrics(supabase, storeId),
      listOrdersByStore(supabase, storeId, { limit: 4 }),
    ]);

  return {
    categories: categories ?? 0,
    activeCategories: activeCategories ?? 0,
    products: products ?? 0,
    featuredProducts: featuredProducts ?? 0,
    ordersToday: ordersMetrics.totalOrdersToday,
    pendingOrders: ordersMetrics.pendingOrders,
    revenueToday: ordersMetrics.revenueToday,
    averageTicketToday: ordersMetrics.averageTicketToday,
    recentOrders,
  };
}
