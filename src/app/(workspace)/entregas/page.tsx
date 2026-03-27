import { MapPinned, Route, Truck } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { DeliveryRouteCard } from "@/features/orders/components/delivery-route-card";
import { PaymentRealtimeSync } from "@/features/payments/components/payment-realtime-sync";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatCurrency } from "@/lib/utils";
import { listOrdersByStore } from "@/services/order-service";
import { getStoreSettingsSnapshot } from "@/services/store-settings-service";

export default async function DeliveryPage() {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const [orders, deliveryZonesResult, settings] = await Promise.all([
    listOrdersByStore(supabase, admin.store.id, { limit: 24 }),
    supabase
      .from("delivery_zones")
      .select("*")
      .eq("store_id", admin.store.id)
      .order("fee_amount", { ascending: true }),
    getStoreSettingsSnapshot(supabase, admin.store.id),
  ]);

  if (deliveryZonesResult.error) {
    throw new Error("Nao foi possivel carregar as zonas de entrega da loja.");
  }

  const deliveryQueue = orders.filter(
    (order) =>
      order.fulfillmentMode === "delivery" &&
      ["ready_for_pickup", "out_for_delivery"].includes(order.status),
  );
  const deliveredToday = orders.filter(
    (order) => order.fulfillmentMode === "delivery" && order.status === "delivered",
  ).length;

  return (
    <div className="space-y-6">
      <PaymentRealtimeSync storeId={admin.store.id} fallbackPollMs={15000} />

      <PageHeader
        eyebrow="Entregas"
        title="Rotas, contatos e ultimo trecho das entregas."
        description="Acompanhe os pedidos prontos para saida, abra a rota no mapa e mantenha o contato com o cliente durante a entrega."
      />

      <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        <Card className="workspace-stat-card border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg border border-brand-yellow/24 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow">
                <Truck className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Fila em rota
                </p>
                <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-foreground">
                  {deliveryQueue.length}
                </h2>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="workspace-stat-card border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-brand-yellow">
                <MapPinned className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Zonas cadastradas
                </p>
                <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-foreground">
                  {deliveryZonesResult.data?.length ?? 0}
                </h2>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="workspace-stat-card border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg border border-emerald-500/24 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                <Route className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Entregues
                </p>
                <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-foreground">
                  {deliveredToday}
                </h2>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {(deliveryZonesResult.data ?? []).map((zone) => (
          <Card key={zone.id} className="workspace-stat-card border-border/60">
            <CardContent className="pt-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Zona
              </p>
              <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-foreground">
                {zone.name}
              </h2>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <p>Entrega estimada {zone.estimated_delivery_minutes} min</p>
                <p>Raio {zone.radius_km?.toFixed(1) ?? "0.0"} km</p>
                <p>Taxa {formatCurrency(zone.fee_amount)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {deliveryQueue.length > 0 ? (
        <section className="grid gap-4 2xl:grid-cols-2">
          {deliveryQueue.map((order) => (
            <DeliveryRouteCard key={order.id} order={order} communication={settings} />
          ))}
        </section>
      ) : (
        <EmptyState
          title="Nenhuma entrega aguardando rota."
          description="Assim que houver pedidos prontos para entrega, eles aparecem aqui automaticamente."
        />
      )}
    </div>
  );
}
