import Link from "next/link";
import { Clock3, MapPinned, ReceiptText, TicketPercent, UserRound } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminClient } from "@/lib/supabase/admin";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { readSearchParam } from "@/lib/db/search-params";
import { AdminOrdersKanban } from "@/features/orders/components/admin-orders-kanban";
import { OrderPrintLink } from "@/features/orders/components/order-print-link";
import { OrderPrintStatusBadge } from "@/features/orders/components/order-print-status-badge";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { OrderStageStepper } from "@/features/orders/components/order-stage-stepper";
import { PaymentStatusBadge } from "@/features/orders/components/payment-status-badge";
import { PaymentRealtimeSync } from "@/features/payments/components/payment-realtime-sync";
import { OrderStatusForm } from "@/features/orders/components/order-status-form";
import { OrderTimeline } from "@/features/orders/components/order-timeline";
import { OrderWhatsAppActions } from "@/features/orders/components/order-whatsapp-actions";
import {
  orderStatusOptions,
  paymentStatusOptions,
  formatPhoneNumber,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
} from "@/features/orders/utils";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import {
  getOrderStatusSummary,
  listOrdersByStore,
} from "@/services/order-service";
import { getStoreSettingsSnapshot } from "@/services/store-settings-service";

function buildStatusHref(status?: string, paymentStatus?: string) {
  const params = new URLSearchParams();

  if (status) {
    params.set("status", status);
  }

  if (paymentStatus) {
    params.set("pagamento", paymentStatus);
  }

  return params.toString() ? `/admin/pedidos?${params.toString()}` : "/admin/pedidos";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const resolvedSearchParams = await searchParams;
  const selectedStatus = readSearchParam(resolvedSearchParams.status);
  const selectedPaymentStatus = readSearchParam(resolvedSearchParams.pagamento);
  const selectedOrderId = readSearchParam(resolvedSearchParams.pedido);
  const statusFilter = orderStatusOptions.find((option) => option.value === selectedStatus)?.value;
  const paymentFilter =
    paymentStatusOptions.find((option) => option.value === selectedPaymentStatus)?.value;

  const [summary, orders, settings] = await Promise.all([
    getOrderStatusSummary(supabase, admin.store.id),
    listOrdersByStore(supabase, admin.store.id, {
      status: statusFilter,
      paymentStatus: paymentFilter,
      limit: 24,
    }),
    getStoreSettingsSnapshot(supabase, admin.store.id),
  ]);

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? orders[0] ?? null;

  const summaryCards = [
    {
      label: "Fila total",
      value: summary.all,
      detail: "Todos os pedidos da operacao.",
    },
    {
      label: "Pendentes",
      value: summary.pending + summary.confirmed,
      detail: "Entrada comercial aguardando cozinha.",
    },
    {
      label: "Em preparo",
      value: summary.preparing,
      detail: "Pedidos ativos na linha de producao.",
    },
    {
      label: "Em rota",
      value: summary.outForDelivery,
      detail: "Ultimo trecho de entrega em andamento.",
    },
  ];

  return (
    <div className="space-y-5">
      <PaymentRealtimeSync storeId={admin.store.id} fallbackPollMs={15000} />

      <PageHeader
        eyebrow="Pedidos"
        title="Fila operacional com filtros, status e historico do pedido."
        description="Acompanhe entrada, pagamento, impressao, atendimento e andamento dos pedidos em um unico fluxo."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/checkout">Abrir checkout</Link>
            </Button>
            <Button asChild>
              <Link href="/admin">Voltar ao resumo</Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
        {summaryCards.map((item) => (
          <Card key={item.label} className="workspace-stat-card border-border/60">
            <CardContent className="px-5 pb-5 pt-5">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  {item.label}
                </p>
                <p className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-foreground">
                  {item.value}
                </p>
                <p className="mt-2 text-sm leading-5 text-muted-foreground">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="workspace-table-shell p-3.5">
        <div className="flex flex-col gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Filtro operacional
            </p>
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Filtros rapidos da operacao
            </h2>
          </div>

          <div className="grid gap-3 2xl:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Status do pedido
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant={!statusFilter ? "default" : "outline"} asChild>
                  <Link href={buildStatusHref(undefined, paymentFilter)}>Todos</Link>
                </Button>
                {orderStatusOptions.map((status) => (
                  <Button
                    key={status.value}
                    variant={statusFilter === status.value ? "default" : "outline"}
                    asChild
                  >
                    <Link href={buildStatusHref(status.value, paymentFilter)}>
                      {status.label}
                    </Link>
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Status do pagamento
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant={!paymentFilter ? "default" : "outline"} asChild>
                  <Link href={buildStatusHref(statusFilter)}>Todos</Link>
                </Button>
                {paymentStatusOptions.map((status) => (
                  <Button
                    key={status.value}
                    variant={paymentFilter === status.value ? "default" : "outline"}
                    asChild
                  >
                    <Link href={buildStatusHref(statusFilter, status.value)}>
                      {status.label}
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {orders.length === 0 ? (
        <EmptyState
          title="Nenhum pedido encontrado para este filtro."
          description="Assim que um novo pedido combinar com este filtro, ele aparece aqui automaticamente."
          actionLabel="Ver todos os pedidos"
          actionHref="/admin/pedidos"
        />
      ) : (
        <div className="grid gap-3 2xl:grid-cols-[minmax(0,1.06fr)_minmax(390px,0.94fr)]">
          <AdminOrdersKanban
            orders={orders}
            selectedOrderId={selectedOrder?.id}
            statusFilter={statusFilter}
            paymentFilter={paymentFilter}
          />

          {selectedOrder ? (
            <div className="space-y-3">
              <Card className="workspace-table-shell border-border/60">
                <CardContent className="px-5 pb-5 pt-4">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <OrderStatusBadge status={selectedOrder.status} />
                          {selectedOrder.payment ? (
                            <PaymentStatusBadge status={selectedOrder.payment.status} />
                          ) : null}
                          <OrderPrintStatusBadge
                            printedAt={selectedOrder.printedAt}
                            reprintCount={selectedOrder.reprintCount}
                          />
                          <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 font-mono text-sm text-muted-foreground">
                            {selectedOrder.code}
                          </span>
                        </div>
                        <div>
                          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                            {selectedOrder.customer?.fullName ?? "Cliente TemChurros"}
                          </h2>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {formatDateTime(selectedOrder.placedAt)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-xl font-semibold tracking-tight text-foreground">
                          {formatCurrency(selectedOrder.totalAmount)}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Subtotal {formatCurrency(selectedOrder.subtotalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-2.5 rounded-lg border border-border/70 bg-background/55 p-3.5 text-sm text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <UserRound className="size-4" />
                        {formatPhoneNumber(selectedOrder.customer?.phone)}
                      </div>
                      <div className="inline-flex items-center gap-2">
                        <MapPinned className="size-4" />
                        {selectedOrder.address?.summary ?? "Retirada na loja"}
                      </div>
                      <div className="inline-flex items-center gap-2">
                        <TicketPercent className="size-4" />
                        {selectedOrder.coupon
                          ? `${selectedOrder.coupon.code} - ${selectedOrder.coupon.title}`
                          : "Sem cupom aplicado"}
                      </div>
                      <div className="inline-flex items-center gap-2">
                        <ReceiptText className="size-4" />
                        {selectedOrder.printedAt
                          ? `Primeira impressao ${formatDateTime(selectedOrder.printedAt)}`
                          : "Ainda nao impresso"}
                      </div>
                      {selectedOrder.lastPrintedAt && selectedOrder.printedAt ? (
                        <div className="inline-flex items-center gap-2">
                          <Clock3 className="size-4" />
                          {selectedOrder.reprintCount > 0
                            ? `Ultima reimpressao ${formatDateTime(selectedOrder.lastPrintedAt)}`
                            : `Ultima impressao ${formatDateTime(selectedOrder.lastPrintedAt)}`}
                        </div>
                      ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-border/70 bg-background/55 p-3.5">
                        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                          Itens
                        </p>
                        <div className="mt-3 space-y-2.5">
                          {selectedOrder.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-3 text-sm text-muted-foreground"
                            >
                              <span className="inline-flex items-center gap-2">
                                <ReceiptText className="size-4" />
                                {item.quantity}x {item.productName}
                              </span>
                              <span>{formatCurrency(item.totalPrice)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-lg border border-border/70 bg-background/55 p-3.5">
                        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                          Totais e pagamento
                        </p>
                        <div className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                          <div className="flex items-center justify-between">
                            <span>Subtotal</span>
                            <span>{formatCurrency(selectedOrder.subtotalAmount)}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Entrega</span>
                            <span>{formatCurrency(selectedOrder.deliveryFeeAmount)}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Desconto</span>
                            <span>{formatCurrency(selectedOrder.discountAmount)}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Pagamento</span>
                            <span>
                              {selectedOrder.payment
                                ? `${getPaymentMethodLabel(selectedOrder.payment.method)} - ${getPaymentStatusMeta(selectedOrder.payment.status).label}`
                                : "Sem registro"}
                            </span>
                          </div>
                          <div className="flex items-center justify-between border-t border-border/70 pt-3 font-heading text-lg font-semibold text-foreground">
                            <span>Total</span>
                            <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {selectedOrder.notes ? (
                      <div className="rounded-lg border border-dashed border-border/70 bg-background/50 px-3.5 py-3.5 text-sm leading-6 text-muted-foreground">
                        {selectedOrder.notes}
                      </div>
                    ) : null}

                    <div className="grid gap-3">
                      <OrderStageStepper
                        orderId={selectedOrder.id}
                        currentStatus={selectedOrder.status}
                        paymentMethod={selectedOrder.payment?.method}
                        paymentStatus={selectedOrder.payment?.status}
                      />
                      <OrderStatusForm
                        orderId={selectedOrder.id}
                        currentStatus={selectedOrder.status}
                        paymentMethod={selectedOrder.payment?.method}
                        paymentStatus={selectedOrder.payment?.status}
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/acompanhar/${selectedOrder.code}`}>
                            Abrir acompanhamento
                          </Link>
                        </Button>
                        <OrderPrintLink
                          orderId={selectedOrder.id}
                          printedAt={selectedOrder.printedAt}
                          reprintCount={selectedOrder.reprintCount}
                        />
                      </div>
                      <OrderWhatsAppActions order={selectedOrder} communication={settings} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="workspace-stat-card border-border/60">
                <CardContent className="px-5 pb-5 pt-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Clock3 className="size-4 text-brand-yellow" />
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Historico operacional
                      </p>
                    </div>
                    <OrderTimeline
                      history={selectedOrder.history}
                      currentStatus={selectedOrder.status}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
