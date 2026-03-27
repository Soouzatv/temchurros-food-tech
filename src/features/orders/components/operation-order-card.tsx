import Link from "next/link";
import { Clock3, MapPinned, ReceiptText, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { StoreCommunicationProfile } from "@/features/communications/types";
import { OrderPrintLink } from "@/features/orders/components/order-print-link";
import { OrderPrintStatusBadge } from "@/features/orders/components/order-print-status-badge";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { OrderWhatsAppActions } from "@/features/orders/components/order-whatsapp-actions";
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

interface OperationOrderCardProps {
  order: OrderRecord;
  communication: StoreCommunicationProfile;
  href?: string;
}

export function OperationOrderCard({
  order,
  communication,
  href = `/admin/pedidos?pedido=${order.id}`,
}: OperationOrderCardProps) {
  return (
    <article className="workspace-quick-link p-3.5 transition duration-200 hover:-translate-y-0.5">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.status} />
              {order.payment ? <PaymentStatusBadge status={order.payment.status} /> : null}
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
            <p className="font-heading text-base font-semibold tracking-tight text-foreground">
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
          <Button size="sm" variant="outline" asChild>
            <Link href={href}>Abrir pedido</Link>
          </Button>
          <OrderPrintLink
            orderId={order.id}
            printedAt={order.printedAt}
            reprintCount={order.reprintCount}
            compact
          />
          <Button size="sm" variant="outline" asChild>
            <Link href={`/acompanhar/${order.code}`}>Ver acompanhamento</Link>
          </Button>
        </div>

        <OrderWhatsAppActions order={order} communication={communication} compact />
      </div>
    </article>
  );
}
