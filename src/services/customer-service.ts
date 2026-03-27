import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type CustomerRow = Database["public"]["Tables"]["customers"]["Row"];

export interface CustomerSummary {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
}

export async function listCustomersByStore(
  supabase: SupabaseClient<Database>,
  storeId: string,
  limit = 24,
): Promise<CustomerSummary[]> {
  const [customersResult, ordersResult] = await Promise.all([
    supabase
      .from("customers")
      .select("*")
      .eq("store_id", storeId)
      .order("updated_at", { ascending: false })
      .limit(limit),
    supabase
      .from("orders")
      .select("customer_id, total_amount, status, placed_at")
      .eq("store_id", storeId)
      .not("customer_id", "is", null),
  ]);

  if (customersResult.error) {
    throw new Error("Nao foi possivel carregar os clientes da loja.");
  }

  if (ordersResult.error) {
    throw new Error("Nao foi possivel carregar o historico de pedidos dos clientes.");
  }

  const customers = customersResult.data ?? [];
  const orders = ordersResult.data ?? [];
  const orderMap = new Map<
    string,
    {
      orderCount: number;
      totalSpent: number;
      lastOrderAt: string | null;
    }
  >();

  for (const order of orders) {
    const customerId = order.customer_id;

    if (!customerId) {
      continue;
    }

    const current = orderMap.get(customerId) ?? {
      orderCount: 0,
      totalSpent: 0,
      lastOrderAt: null,
    };

    current.orderCount += 1;

    if (order.status !== "cancelled") {
      current.totalSpent += order.total_amount;
    }

    if (!current.lastOrderAt || order.placed_at > current.lastOrderAt) {
      current.lastOrderAt = order.placed_at;
    }

    orderMap.set(customerId, current);
  }

  return customers.map((customer: CustomerRow) => {
    const metrics = orderMap.get(customer.id);

    return {
      id: customer.id,
      fullName: customer.full_name,
      email: customer.email,
      phone: customer.phone,
      notes: customer.notes,
      isActive: customer.is_active,
      createdAt: customer.created_at,
      updatedAt: customer.updated_at,
      orderCount: metrics?.orderCount ?? 0,
      totalSpent: metrics?.totalSpent ?? 0,
      lastOrderAt: metrics?.lastOrderAt ?? null,
    };
  });
}
