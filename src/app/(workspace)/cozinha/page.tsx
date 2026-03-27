import { Flame, PackageCheck, TimerReset } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { OperationOrderCard } from "@/features/orders/components/operation-order-card";
import { PaymentRealtimeSync } from "@/features/payments/components/payment-realtime-sync";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import type { OrderStatusValue } from "@/features/orders/types";
import { listOrdersByStore } from "@/services/order-service";
import { getStoreSettingsSnapshot } from "@/services/store-settings-service";

const kitchenColumns = [
  {
    title: "Entradas recentes",
    description: "Pedidos ja liberados por pagamento e recem-entrados na linha.",
    statuses: ["confirmed"] as OrderStatusValue[],
    icon: TimerReset,
  },
  {
    title: "Em preparo",
    description: "Pedidos ativos em montagem, fritura ou finalizacao.",
    statuses: ["preparing"] as OrderStatusValue[],
    icon: Flame,
  },
  {
    title: "Expedicao",
    description: "Pedidos prontos para balcao ou saida para entrega.",
    statuses: ["ready_for_pickup", "out_for_delivery"] as OrderStatusValue[],
    icon: PackageCheck,
  },
];

export default async function KitchenPage() {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const [orders, settings] = await Promise.all([
    listOrdersByStore(supabase, admin.store.id, { limit: 24 }),
    getStoreSettingsSnapshot(supabase, admin.store.id),
  ]);

  return (
    <div className="space-y-6">
      <PaymentRealtimeSync storeId={admin.store.id} fallbackPollMs={15000} />

      <PageHeader
        eyebrow="Cozinha"
        title="Fila de producao organizada por etapa."
        description="Acompanhe os pedidos liberados para cozinha, o que esta em preparo e o que ja pode seguir para expedicao."
      />

      <section className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {kitchenColumns.map((column) => {
          const Icon = column.icon;
          const items = orders.filter((order) => column.statuses.includes(order.status));

          return (
            <div key={column.title} className="space-y-4">
              <Card className="workspace-stat-card border-border/60">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        {column.title}
                      </p>
                      <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-foreground">
                        {items.length}
                      </h2>
                    </div>
                    <span className="flex size-9 items-center justify-center rounded-lg border border-brand-yellow/24 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow">
                      <Icon className="size-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {column.description}
                  </p>
                </CardContent>
              </Card>

              {items.length > 0 ? (
                items.map((order) => (
                  <OperationOrderCard
                    key={order.id}
                    order={order}
                    communication={settings}
                  />
                ))
              ) : (
                <EmptyState
                  title="Fila vazia neste momento."
                  description="Quando houver pedidos nesta etapa, eles aparecem aqui automaticamente."
                />
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
