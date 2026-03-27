import { ExternalLink, MapPinned, Phone } from "lucide-react";

import { OrderPrintLink } from "@/features/orders/components/order-print-link";
import { OrderPrintStatusBadge } from "@/features/orders/components/order-print-status-badge";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { OrderWhatsAppActions } from "@/features/orders/components/order-whatsapp-actions";
import { PaymentStatusBadge } from "@/features/orders/components/payment-status-badge";
import type { StoreCommunicationProfile } from "@/features/communications/types";
import type { OrderRecord } from "@/features/orders/types";
import { buildGoogleMapsAddressUrl, formatPhoneNumber } from "@/features/orders/utils";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { getOrderRouteQrCodeData } from "@/services/print-service";

export async function DeliveryRouteCard({
  order,
  communication,
}: {
  order: OrderRecord;
  communication: StoreCommunicationProfile;
}) {
  const destinationUrl = buildGoogleMapsAddressUrl(order.address);
  const { qrCodeDataUrl } = await getOrderRouteQrCodeData(order);

  return (
    <article className="workspace-table-shell p-3.5">
      <div className="grid gap-3 lg:grid-cols-[1fr_155px]">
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

          <div className="grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
            <div className="rounded-lg border border-border/70 bg-slate-50/72 px-3.5 py-3.5 dark:bg-white/3">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase">Contato</p>
              <p className="mt-3 inline-flex items-center gap-2 text-foreground">
                <Phone className="size-4" />
                {formatPhoneNumber(order.customer?.phone)}
              </p>
            </div>
            <div className="rounded-lg border border-border/70 bg-slate-50/72 px-3.5 py-3.5 dark:bg-white/3">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase">Endereco</p>
              <p className="mt-3 inline-flex items-start gap-2 text-foreground">
                <MapPinned className="mt-1 size-4" />
                <span>{order.address?.summary ?? "Endereco indisponivel"}</span>
              </p>
            </div>
          </div>

          {order.notes ? (
            <div className="rounded-lg border border-dashed border-border/70 bg-background/55 px-3.5 py-3.5 text-sm leading-6 text-muted-foreground">
              {order.notes}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {destinationUrl ? (
              <Button size="sm" variant="outline" asChild>
                <a href={destinationUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-4" />
                  Abrir no Google Maps
                </a>
              </Button>
            ) : null}
            <OrderPrintLink
              orderId={order.id}
              printedAt={order.printedAt}
              reprintCount={order.reprintCount}
              compact
            />
          </div>

          <OrderWhatsAppActions order={order} communication={communication} compact />
        </div>

        <div className="rounded-lg border border-border/70 bg-slate-50/72 p-3.5 dark:bg-white/3">
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            QR da rota
          </p>
          <div className="mt-3 flex min-h-[144px] items-center justify-center rounded-lg border border-border/70 bg-white p-3 dark:bg-slate-950">
            {qrCodeDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrCodeDataUrl}
                alt={`QR Code de rota do pedido ${order.code}`}
                className="size-[128px] object-contain"
              />
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                Endereco sem dados suficientes para gerar a rota.
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
