import Link from "next/link";
import { Clock3, MapPinned, ReceiptText, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OrderPrintLink } from "@/features/orders/components/order-print-link";
import { Card, CardContent } from "@/components/ui/card";
import { OrderPrintStatusBadge } from "@/features/orders/components/order-print-status-badge";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { PaymentStatusBadge } from "@/features/orders/components/payment-status-badge";
import type { OrderRecord } from "@/features/orders/types";
import {
  formatPhoneNumber,
  getFulfillmentModeLabel,
  getOrderChannelLabel,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
} from "@/features/orders/utils";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface AdminOrderListProps {
  orders: OrderRecord[];
  selectedOrderId?: string;
  statusFilter?: string;
  paymentFilter?: string;
}

function buildDetailsHref(orderId: string, statusFilter?: string, paymentFilter?: string) {
  const params = new URLSearchParams();

  params.set("pedido", orderId);

  if (statusFilter) {
    params.set("status", statusFilter);
  }

  if (paymentFilter) {
    params.set("pagamento", paymentFilter);
  }

  return `/admin/pedidos?${params.toString()}`;
}

export function AdminOrderList({
  orders,
  selectedOrderId,
  statusFilter,
  paymentFilter,
}: AdminOrderListProps) {
  return (
    <div className="workspace-table-shell p-2.5">
      <div className="flex items-center justify-between gap-3 px-2.5 pb-2.5 pt-0.5">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Fila operacional
          </p>
          <h2 className="mt-1.5 font-heading text-lg font-semibold tracking-tight text-foreground">
            Pedidos em andamento
          </h2>
        </div>
        <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          {orders.length} pedidos
        </span>
      </div>

      <div className="grid gap-2.5">
        {orders.map((order) => {
          const isActive = order.id === selectedOrderId;

          return (
            <Card
              key={order.id}
              className={cn(
                "border-border/70 bg-slate-50/72 shadow-none transition duration-200 dark:bg-white/3",
                isActive
                  ? "border-indigo-200 bg-indigo-50/72 shadow-[0_14px_34px_rgba(79,70,229,0.12)] dark:border-indigo-400/20 dark:bg-indigo-400/10"
                  : "hover:border-slate-300 hover:bg-white dark:hover:border-white/12 dark:hover:bg-white/6",
              )}
            >
              <CardContent className="px-4 pb-4 pt-4">
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <OrderStatusBadge status={order.status} />
                        {order.payment ? (
                          <PaymentStatusBadge status={order.payment.status} />
                        ) : null}
                        <OrderPrintStatusBadge
                          printedAt={order.printedAt}
                          reprintCount={order.reprintCount}
                        />
                        <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 font-mono text-sm text-muted-foreground">
                          {order.code}
                        </span>
                        <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                          {getFulfillmentModeLabel(order.fulfillmentMode)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-heading text-base font-semibold tracking-tight text-foreground">
                          {order.customer?.fullName ?? "Cliente TemChurros"}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatDateTime(order.placedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
                        {formatCurrency(order.totalAmount)}
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {order.items.reduce((total, item) => total + item.quantity, 0)} item(ns)
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2.5 text-sm text-muted-foreground md:grid-cols-2">
                    <span className="inline-flex items-center gap-2">
                      <ReceiptText className="size-4" />
                      {order.items.map((item) => item.productName).slice(0, 3).join(" - ")}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Clock3 className="size-4" />
                      {getOrderChannelLabel(order.channel)}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <ReceiptText className="size-4" />
                      {order.payment
                        ? `${getPaymentMethodLabel(order.payment.method)} - ${getPaymentStatusMeta(order.payment.status).label}`
                        : "Sem pagamento registrado"}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <UserRound className="size-4" />
                      {formatPhoneNumber(order.customer?.phone)}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPinned className="size-4" />
                      {order.address?.summary ?? "Retirada na loja"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant={isActive ? "default" : "outline"} asChild>
                      <Link href={buildDetailsHref(order.id, statusFilter, paymentFilter)}>
                        {isActive ? "Pedido selecionado" : "Ver detalhes"}
                      </Link>
                    </Button>
                    <OrderPrintLink
                      orderId={order.id}
                      printedAt={order.printedAt}
                      reprintCount={order.reprintCount}
                      compact
                    />
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/acompanhar/${order.code}`}>Acompanhar cliente</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
