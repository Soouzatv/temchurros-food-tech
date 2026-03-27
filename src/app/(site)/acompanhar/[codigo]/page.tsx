import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPinned, ReceiptText, UserRound } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { PaymentStatusBadge } from "@/features/orders/components/payment-status-badge";
import { PaymentRealtimeSync } from "@/features/payments/components/payment-realtime-sync";
import { PixPaymentPanel } from "@/features/orders/components/pix-payment-panel";
import { OrderTimeline } from "@/features/orders/components/order-timeline";
import {
  formatPhoneNumber,
  getFulfillmentModeLabel,
  getOrderChannelLabel,
} from "@/features/orders/utils";
import { formatCurrency } from "@/lib/utils";
import { getOrderByCodeForStoreSlug } from "@/services/order-service";

export const dynamic = "force-dynamic";

export default async function TrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ codigo: string }>;
  searchParams?: Promise<{ pix?: string }>;
}) {
  const { codigo } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const code = decodeURIComponent(codigo).toUpperCase();
  const payload = await getOrderByCodeForStoreSlug(siteConfig.storeSlug, code);

  if (!payload?.order) {
    notFound();
  }

  const { order } = payload;

  return (
    <div className="section-space">
      <div className="page-shell space-y-6">
        <PaymentRealtimeSync orderId={order.id} fallbackPollMs={10000} />

        <PageHeader
          eyebrow="Acompanhamento"
          title={`Pedido ${order.code}`}
          description="Acompanhe o pagamento, o andamento do pedido e as atualizacoes da operacao em um unico lugar."
          actions={
            <>
              <OrderStatusBadge status={order.status} />
              {order.payment ? <PaymentStatusBadge status={order.payment.status} /> : null}
              <Button variant="outline" asChild>
                <Link href="/cardapio">
                  Voltar ao cardapio
                  <ArrowRight />
                </Link>
              </Button>
            </>
          }
        />

        <section className="grid gap-4 md:grid-cols-4">
          <div className="site-stat-card p-4">
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Cliente
            </p>
            <p className="mt-3 font-heading text-xl font-semibold text-foreground">
              {order.customer?.fullName ?? "Cliente TemChurros"}
            </p>
          </div>
          <div className="site-stat-card p-4">
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Total
            </p>
            <p className="mt-3 font-heading text-xl font-semibold text-foreground">
              {formatCurrency(order.totalAmount)}
            </p>
          </div>
          <div className="site-stat-card p-4">
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Atendimento
            </p>
            <p className="mt-3 font-heading text-xl font-semibold text-foreground">
              {getFulfillmentModeLabel(order.fulfillmentMode)}
            </p>
          </div>
          <div className="site-stat-card p-4">
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Canal
            </p>
            <p className="mt-3 font-heading text-xl font-semibold text-foreground">
              {getOrderChannelLabel(order.channel)}
            </p>
          </div>
        </section>

        {order.payment ? (
          <PixPaymentPanel
            orderId={order.id}
            orderCode={order.code}
            payment={order.payment}
            autoOpen={resolvedSearchParams?.pix === "1"}
          />
        ) : null}

        <section className="grid gap-4 xl:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)]">
          <div className="site-grid-shell p-6">
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/25 p-4">
                  <p className="inline-flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    <UserRound className="size-4" />
                    Contato
                  </p>
                  <p className="mt-3 font-medium text-foreground">
                    {order.customer?.fullName ?? "Cliente TemChurros"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatPhoneNumber(order.customer?.phone)}
                  </p>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/25 p-4">
                  <p className="inline-flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    <MapPinned className="size-4" />
                    Destino
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {order.address?.summary ?? "Retirada na loja"}
                  </p>
                </div>
              </div>

              <div className="site-filter-shell p-5">
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  Itens do pedido
                </p>
                <div className="mt-4 space-y-3">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background px-4 py-4 text-sm text-muted-foreground"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ReceiptText className="size-4" />
                        {item.quantity}x {item.productName}
                      </span>
                      <span className="font-medium text-foreground">
                        {formatCurrency(item.totalPrice)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(order.subtotalAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Entrega</span>
                    <span>{formatCurrency(order.deliveryFeeAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Desconto</span>
                    <span>{formatCurrency(order.discountAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between font-heading text-xl font-semibold text-foreground">
                    <span>Total</span>
                    <span>{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {order.notes ? (
                <div className="rounded-xl border border-brand-yellow/25 bg-brand-yellow/10 px-4 py-4 text-sm leading-7 text-muted-foreground">
                  {order.notes}
                </div>
              ) : null}
            </div>
          </div>

          <div className="site-grid-shell p-6">
            <div className="space-y-4">
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Andamento do pedido
              </p>
              <OrderTimeline history={order.history} currentStatus={order.status} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
