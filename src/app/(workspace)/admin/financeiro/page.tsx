import Link from "next/link";
import { CircleDollarSign, CreditCard, ReceiptText, Wallet } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { getFinanceOverview } from "@/services/finance-service";
import { listOrdersByStore } from "@/services/order-service";

export default async function AdminFinancePage() {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const [overview, recentOrders] = await Promise.all([
    getFinanceOverview(supabase, admin.store.id),
    listOrdersByStore(supabase, admin.store.id, { limit: 4 }),
  ]);

  const financeHighlights = [
    {
      title: "Receita do dia",
      value: formatCurrency(overview.revenueToday),
      detail: "Pedidos nao cancelados liquidados no fluxo comercial.",
    },
    {
      title: "Receita do mes",
      value: formatCurrency(overview.monthRevenue),
      detail: "Acumulado para leitura de caixa e ritmo operacional.",
    },
    {
      title: "Pagamentos liquidados",
      value: formatCurrency(overview.paidPaymentsToday),
      detail: "Volume em pagamentos com status pago hoje.",
    },
    {
      title: "Pagamentos pendentes",
      value: String(overview.pendingPaymentsToday),
      detail: "Transacoes aguardando confirmacao ou conciliacao.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Financeiro"
        title="Caixa, receita e reflexo por pedido na mesma camada operacional."
        description="O shell financeiro agora conversa com pedidos e pagamentos reais do Supabase, preparando o terreno para Pix, conciliacao e fechamento por turno."
        actions={
          <Button variant="outline" asChild>
            <Link href="/admin/pedidos">Cruzar com operacao</Link>
          </Button>
        }
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {financeHighlights.map((item) => (
          <Card key={item.title} className="workspace-stat-card border-border/60">
            <CardContent className="pt-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                {item.title}
              </p>
              <p className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground">
                {item.value}
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="workspace-table-shell overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border/70 px-6 py-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Impacto do dia
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                Indicadores financeiros conectados a pedidos
              </h2>
            </div>
            <span className="metric-chip">{overview.totalOrdersToday} pedidos hoje</span>
          </div>

          <div className="grid gap-4 p-4 md:grid-cols-2">
            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl border border-brand-yellow/24 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow">
                    <CircleDollarSign className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Ticket medio
                    </p>
                    <h3 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                      {formatCurrency(overview.averageTicketToday)}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-brand-yellow">
                    <Wallet className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Descontos do dia
                    </p>
                    <h3 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                      {formatCurrency(overview.discountsToday)}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl border border-brand-orange/22 bg-brand-orange/12 text-brand-orange">
                    <ReceiptText className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Taxa de entrega
                    </p>
                    <h3 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                      {formatCurrency(overview.deliveryFeesToday)}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl border border-emerald-500/24 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                    <CreditCard className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Fila aberta
                    </p>
                    <h3 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                      {overview.pendingOrders}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <div className="space-y-4">
          <Card className="workspace-table-shell border-border/60">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Pagamentos recentes
                  </p>
                  <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
                    Ultimas movimentacoes
                  </h2>
                </div>

                <div className="grid gap-3">
                  {overview.recentPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="rounded-[1.35rem] border border-border/70 bg-background/55 px-4 py-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-foreground">
                            {payment.orderCode ?? "Pagamento sem pedido vinculado"}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {payment.provider} - {payment.method}
                          </p>
                        </div>
                        <p className="font-heading text-xl font-semibold text-foreground">
                          {formatCurrency(payment.amount)}
                        </p>
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">
                        {payment.paid_at ? formatDateTime(payment.paid_at) : "Aguardando baixa"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="workspace-stat-card border-border/60">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Pedidos com reflexo financeiro
                  </p>
                  <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
                    Base pronta para conciliacao por pedido
                  </h2>
                </div>
                <div className="grid gap-3">
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-[1.35rem] border border-border/70 bg-background/55 px-4 py-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <OrderStatusBadge status={order.status} />
                            <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 font-mono text-sm text-muted-foreground">
                              {order.code}
                            </span>
                          </div>
                          <p className="font-medium text-foreground">
                            {order.customer?.fullName ?? "Cliente TemChurros"}
                          </p>
                        </div>
                        <p className="font-heading text-xl font-semibold text-foreground">
                          {formatCurrency(order.totalAmount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
