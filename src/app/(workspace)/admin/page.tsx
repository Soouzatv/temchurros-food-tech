import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  ChartSpline,
  Clock3,
  Download,
  Flame,
  Percent,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { SectionTitle } from "@/components/shared/section-title";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { PaymentRealtimeSync } from "@/features/payments/components/payment-realtime-sync";
import { BridgeHealthCard } from "@/features/printing/components/bridge-health-card";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { listCategoriesByStore } from "@/services/category-service";
import { getAdminDashboardSummary } from "@/services/dashboard-service";
import { listStorePrintBridgeStatuses } from "@/services/print-bridge-monitor-service";

export default async function AdminOverviewPage() {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const [summary, categories, bridges] = await Promise.all([
    getAdminDashboardSummary(supabase, admin.store.id),
    listCategoriesByStore(supabase, admin.store.id),
    listStorePrintBridgeStatuses(supabase, admin.store.id),
  ]);

  const metrics = [
    {
      label: "Pedidos do dia",
      value: String(summary.ordersToday),
      detail: "Pedidos recebidos hoje pela loja.",
      icon: ShoppingBag,
    },
    {
      label: "Fila ativa",
      value: String(summary.pendingOrders),
      detail: "Pedidos pendentes de conclusao na operacao.",
      icon: Flame,
    },
    {
      label: "Faturamento do dia",
      value: formatCurrency(summary.revenueToday),
      detail: "Receita ja confirmada por pagamentos liberados na operacao.",
      icon: ChartSpline,
    },
    {
      label: "Ticket medio",
      value: formatCurrency(summary.averageTicketToday),
      detail: "Valor medio dos pedidos pagos no dia.",
      icon: Percent,
    },
  ];

  const quickAccess = [
    {
      title: "Fila de pedidos",
      description: "Acompanhe entrada, confirmacao, preparo e despacho.",
      href: "/admin/pedidos",
      detail: `${summary.pendingOrders} pedidos exigindo acao`,
      icon: ShoppingBag,
    },
    {
      title: "Cozinha",
      description: "Leitura de producao por etapa com foco em SLA.",
      href: "/cozinha",
      detail: "Operacao pronta para expedicao",
      icon: Flame,
    },
    {
      title: "Entregas",
      description: "Ultimo trecho, distribuicao e roteamento.",
      href: "/entregas",
      detail: "Fila pronta para despacho e acompanhamento",
      icon: Truck,
    },
    {
      title: "Catalogo",
      description: "Curadoria do mix comercial e vitrine premium.",
      href: "/admin/produtos",
      detail: `${summary.products} itens cadastrados`,
      icon: Blocks,
    },
    {
      title: "Cupons",
      description: "Campanhas, incentivo de recompra e promocao ativa.",
      href: "/admin/cupons",
      detail: "Regras reais ligadas ao checkout",
      icon: Percent,
    },
    {
      title: "Configuracoes",
      description: "Loja, horario, entrega base e canais operacionais.",
      href: "/admin/configuracoes",
      detail: "Dados da loja e comunicacao centralizados",
      icon: Store,
    },
    {
      title: "Downloads",
      description: "Bridge local do Windows para auto print e setup de loja.",
      href: "/admin/downloads",
      detail: "Pacote operacional para impressora termica",
      icon: Download,
    },
  ];

  return (
    <div className="space-y-5">
      <PaymentRealtimeSync storeId={admin.store.id} fallbackPollMs={15000} />

      <PageHeader
        eyebrow="Painel executivo"
        title="Painel operacional da TemChurros com pedidos, catalogo e despacho."
        description="Acompanhe a operacao da loja, os pedidos do dia, o catalogo ativo e a saude do bridge de impressao em um unico lugar."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/admin/pedidos">Fila de pedidos</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/produtos">
                Gerir produtos
                <ArrowRight />
              </Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <Card key={metric.label} className="workspace-stat-card border-border/60">
              <CardContent className="px-5 pb-5 pt-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      {metric.label}
                    </p>
                    <p className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-foreground">
                      {metric.value}
                    </p>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-lg border border-brand-blue/15 bg-brand-blue/10 text-brand-blue dark:border-white/10 dark:bg-white/8 dark:text-brand-yellow">
                    <Icon className="size-3.5" />
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-5 text-muted-foreground">
                  {metric.detail}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {quickAccess.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="workspace-quick-link group p-3.5 transition hover:-translate-y-0.5 hover:border-brand-blue/18"
            >
              <div className="flex h-full flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg border border-brand-yellow/22 bg-brand-yellow/12 text-brand-ink dark:border-brand-yellow/16 dark:bg-brand-yellow/10 dark:text-brand-yellow">
                    <Icon className="size-3.5" />
                  </span>
                  <span className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Acesso rapido
                  </span>
                </div>
                <div>
                  <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-foreground/84">{item.detail}</p>
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-brand-blue group-hover:translate-x-0.5 dark:text-brand-yellow">
                    Abrir
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-3 2xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
        <div className="space-y-3">
          <SectionTitle
            eyebrow="Estrutura cadastrada"
            title="Catalogo, operacao e leitura gerencial no mesmo painel."
            description="Acompanhe a loja com contexto rapido para tomada de decisao, leitura da fila e administracao do cardapio."
            action={
              <Button variant="outline" asChild>
                <Link href="/admin/produtos">Abrir CRUD completo</Link>
              </Button>
            }
          />

          <div className="grid gap-3 md:grid-cols-2">
            <Card className="workspace-stat-card border-border/60">
              <CardContent className="px-5 pb-5 pt-5">
                <div className="flex items-center gap-3">
                  <Store className="size-5 text-brand-yellow" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Store atual
                    </p>
                    <h2 className="mt-1.5 font-heading text-lg font-semibold tracking-tight text-foreground">
                      {admin.store.name}
                    </h2>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {admin.store.contact_email ?? "Sem e-mail de contato configurado."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="metric-chip">Store unica pronta para multi-loja</span>
                  <span className="metric-chip">Checkout conectado</span>
                </div>
              </CardContent>
            </Card>

            <Card className="workspace-stat-card border-border/60">
              <CardContent className="px-5 pb-5 pt-5">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Curadoria ativa
                </p>
                <h2 className="mt-1.5 font-heading text-lg font-semibold tracking-tight text-foreground">
                  {summary.activeCategories} categorias no ar
                </h2>
                <div className="mt-4 flex items-center gap-3">
                  <Blocks className="size-5 text-brand-blue" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {summary.products} produtos cadastrados - {summary.featuredProducts} em
                      destaque
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.slice(0, 4).map((category) => (
                    <span key={category.id} className="metric-chip">
                      {category.name}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-3">
          <Card className="workspace-table-shell border-border/60">
            <CardContent className="px-5 pb-5 pt-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Fila recente
                  </p>
                  <Button variant="outline" asChild>
                    <Link href="/admin/pedidos">Ver todos</Link>
                  </Button>
                </div>
                {summary.recentOrders.length > 0 ? (
                  summary.recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-lg border border-border/70 bg-background/55 px-4 py-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <OrderStatusBadge status={order.status} />
                            <span className="font-mono text-sm text-muted-foreground">
                              {order.code}
                            </span>
                          </div>
                          <p className="font-medium text-foreground">
                            {order.customer?.fullName ?? "Cliente TemChurros"}
                          </p>
                        </div>
                        <span className="font-heading text-base font-semibold text-foreground">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-2">
                          <Clock3 className="size-4" />
                          {formatDateTime(order.placedAt)}
                        </span>
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/admin/pedidos?pedido=${order.id}`}>Abrir</Link>
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-border/70 bg-background/45 px-4 py-5 text-sm leading-6 text-muted-foreground">
                    Os pedidos mais recentes aparecem aqui assim que entram na operacao.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <BridgeHealthCard
            bridge={bridges[0] ?? null}
            actionHref="/admin/downloads"
            actionLabel="Abrir downloads e setup"
          />
        </div>
      </section>
    </div>
  );
}
