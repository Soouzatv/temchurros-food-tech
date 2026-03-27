import Link from "next/link";
import { Mail, Phone, ShoppingBag, Star, UserRound } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPhoneNumber } from "@/features/orders/utils";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { listCustomersByStore } from "@/services/customer-service";

export default async function AdminCustomersPage() {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const customers = await listCustomersByStore(supabase, admin.store.id);

  const activeCustomers = customers.filter((customer) => customer.isActive);
  const topCustomer = [...customers].sort((left, right) => right.totalSpent - left.totalSpent)[0];
  const totalRevenue = customers.reduce((total, customer) => total + customer.totalSpent, 0);
  const totalOrders = customers.reduce((total, customer) => total + customer.orderCount, 0);
  const averageTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const metrics = [
    {
      label: "Base cadastrada",
      value: String(customers.length),
      detail: "Clientes persistidos por checkout e operacao.",
    },
    {
      label: "Clientes ativos",
      value: String(activeCustomers.length),
      detail: "Prontos para recorrencia e campanhas futuras.",
    },
    {
      label: "Receita vinculada",
      value: formatCurrency(totalRevenue),
      detail: "Soma historica dos pedidos nao cancelados.",
    },
    {
      label: "Ticket medio",
      value: formatCurrency(averageTicket),
      detail: "Media por pedido entre clientes identificados.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Clientes"
        title="Relacionamento, recorrencia e leitura comercial da base real."
        description="O painel agora usa clientes vindos do Supabase, conectando cadastro, historico de pedidos e valor acumulado por relacionamento."
        actions={
          <Button variant="outline" asChild>
            <Link href="/admin/pedidos">Cruzar com pedidos</Link>
          </Button>
        }
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((item) => (
          <Card key={item.label} className="workspace-stat-card border-border/60">
            <CardContent className="pt-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                {item.label}
              </p>
              <p className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground">
                {item.value}
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {customers.length === 0 ? (
        <EmptyState
          title="Nenhum cliente identificado ainda."
          description="Assim que novos pedidos reais forem concluidos pelo checkout, esta tela comeca a montar a base de relacionamento da TemChurros."
          actionLabel="Abrir checkout"
          actionHref="/checkout"
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="workspace-table-shell overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-6 py-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Base atual
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                  Clientes identificados no canal proprio
                </h2>
              </div>
              <span className="metric-chip">{customers.length} registros</span>
            </div>

            <div className="grid gap-3 p-4">
              {customers.map((customer) => (
                <article
                  key={customer.id}
                  className="workspace-quick-link p-5 transition hover:border-brand-blue/18"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex size-10 items-center justify-center rounded-2xl border border-brand-yellow/22 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow">
                            <UserRound className="size-4" />
                          </span>
                          <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                            {customer.isActive ? "Ativo" : "Inativo"}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                            {customer.fullName}
                          </h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Ultima atualizacao {formatDateTime(customer.updatedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-heading text-2xl font-semibold text-foreground">
                          {formatCurrency(customer.totalSpent)}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {customer.orderCount} pedido(s)
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
                      <span className="inline-flex items-center gap-2">
                        <Phone className="size-4" />
                        {formatPhoneNumber(customer.phone)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Mail className="size-4" />
                        {customer.email ?? "Sem e-mail"}
                      </span>
                    </div>

                    {customer.notes ? (
                      <div className="rounded-2xl border border-dashed border-border/70 bg-background/45 px-4 py-3 text-sm leading-7 text-muted-foreground">
                        {customer.notes}
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="space-y-4">
            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl border border-brand-yellow/25 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow">
                    <Star className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Cliente de maior valor
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                      {topCustomer?.fullName ?? "Sem dados"}
                    </h2>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {topCustomer
                    ? `${formatCurrency(topCustomer.totalSpent)} acumulados em ${topCustomer.orderCount} pedido(s).`
                    : "Assim que a base crescer, o painel destaca o melhor cliente aqui."}
                </p>
              </CardContent>
            </Card>

            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-brand-yellow">
                    <ShoppingBag className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Leitura para CRM
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                      Base pronta para segmentos
                    </h2>
                  </div>
                </div>
                <div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground">
                  <p>Clientes agora possuem ligacao direta com pedido, valor e data da ultima compra.</p>
                  <p>O proximo passo natural e adicionar tags, campanhas e automacoes de recorrencia.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
