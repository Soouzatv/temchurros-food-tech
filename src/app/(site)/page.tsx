import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  CircleGauge,
  Radar,
  ReceiptText,
  Sparkles,
} from "lucide-react";

import { ProductCard } from "@/components/shared/product-card";
import { SectionTitle } from "@/components/shared/section-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  architectureHighlights,
  featuredProducts,
  heroMetrics,
  heroWorkflow,
  platformPillars,
} from "@/data/marketing";
import { liveOrders } from "@/data/operations";
import { formatCurrency } from "@/lib/utils";

const pillarIcons = [Blocks, Radar, CircleGauge];

export default function HomePage() {
  return (
    <div className="section-space">
      <div className="page-shell flex flex-col gap-10">
        <section className="site-filter-shell grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="space-y-2">
            <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
              TemChurros Food Tech
            </p>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Plataforma operacional para vender, preparar e entregar com o mesmo ritmo.
            </h1>
            <p className="max-w-3xl text-base leading-8 text-muted-foreground">
              A base real ja conecta catalogo, carrinho, checkout, pedidos, acompanhamento
              e backoffice. Agora o shell visual tambem conversa com a linguagem do
              template, sem perder a personalidade da TemChurros.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild className="bg-brand-yellow text-brand-ink hover:bg-brand-gold">
              <Link href="/cardapio">
                Explorar cardapio
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin">Abrir operacao</Link>
            </Button>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.08fr)_360px]">
          <div className="surface-panel hero-panel p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge
                    variant="outline"
                    className="border-brand-yellow/35 bg-brand-yellow/12 text-brand-ink"
                  >
                    <Sparkles className="size-4" />
                    base real conectada
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Operacao pronta para cardapio, checkout e workspace
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {heroMetrics.map((metric) => (
                    <div key={metric.label} className="site-stat-card p-4">
                      <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                        indicador
                      </p>
                      <p className="mt-3 font-heading text-2xl font-semibold text-foreground">
                        {metric.value}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="site-grid-shell p-5">
                  <div className="space-y-3">
                    <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                      Fluxo do produto
                    </p>
                    <div className="grid gap-3">
                      {heroWorkflow.map((item, index) => (
                        <div
                          key={item}
                          className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/35 px-4 py-4"
                        >
                          <span className="inline-flex size-8 items-center justify-center rounded-lg border border-brand-blue/15 bg-brand-blue/8 font-heading text-sm font-semibold text-brand-blue">
                            0{index + 1}
                          </span>
                          <p className="text-sm leading-7 text-muted-foreground">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <aside className="space-y-4">
                <div className="site-stat-card p-5">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Fila recente
                  </p>
                  <div className="mt-4 space-y-3">
                    {liveOrders.slice(0, 3).map((order) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-border/70 bg-muted/25 px-4 py-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <Badge variant="outline">{order.code}</Badge>
                          <span className="font-heading text-lg font-semibold text-foreground">
                            {formatCurrency(order.total)}
                          </span>
                        </div>
                        <p className="mt-3 font-medium text-foreground">{order.customerName}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{order.channel}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="site-grid-shell p-5">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Entrada rapida
                  </p>
                  <div className="mt-4 grid gap-2">
                    <Button variant="outline" asChild className="justify-between">
                      <Link href="/checkout">
                        Checkout real
                        <ArrowRight />
                      </Link>
                    </Button>
                    <Button variant="outline" asChild className="justify-between">
                      <Link href="/acompanhar/TC-2401">
                        Acompanhar pedido
                        <ArrowRight />
                      </Link>
                    </Button>
                    <Button variant="outline" asChild className="justify-between">
                      <Link href="/admin/pedidos">
                        Operacao de pedidos
                        <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <SectionTitle
            eyebrow="Pilares"
            title="A mesma fundacao suporta frente de venda e backoffice."
            description="A estetica agora fica mais proxima do template, mas o conteudo continua orientado a food-tech e operacao real."
          />

          <div className="grid gap-4 lg:grid-cols-3">
            {platformPillars.map((pillar, index) => {
              const Icon = pillarIcons[index];

              return (
                <div key={pillar.title} className="site-grid-shell p-6">
                  <span className="inline-flex size-12 items-center justify-center rounded-lg border border-brand-blue/15 bg-brand-blue/8 text-brand-blue">
                    <Icon className="size-5" />
                  </span>
                  <h2 className="mt-5 font-heading text-2xl font-semibold tracking-tight text-foreground">
                    {pillar.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-5">
          <SectionTitle
            eyebrow="Catalogo"
            title="Produtos com leitura comercial forte e hierarquia clara."
            description="A vitrine publica segue ligada ao banco real, mas agora senta melhor na estrutura do template."
            action={
              <Button variant="outline" asChild>
                <Link href="/cardapio">Ver catalogo completo</Link>
              </Button>
            }
          />

          <div className="grid gap-4 lg:grid-cols-3">
            {featuredProducts.slice(0, 3).map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_360px]">
          <div className="site-grid-shell p-6">
            <div className="space-y-4">
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Arquitetura aplicada
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                Produto pronto para evoluir sem jogar fora o que ja funciona.
              </h2>
              <div className="grid gap-3">
                {architectureHighlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-4"
                  >
                    <ReceiptText className="mt-1 size-4 text-brand-blue" />
                    <p className="text-sm leading-7 text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="site-grid-shell p-6">
            <div className="space-y-3">
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Proximo passo
              </p>
              <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                Pix, realtime e distribuicao operacional.
              </h2>
              <p className="text-sm leading-7 text-muted-foreground">
                A estrutura do pedido ja existe. O proximo salto e ligar pagamento,
                assinaturas realtime e filas dedicadas para cozinha e entregas.
              </p>
              <Button asChild className="mt-2 bg-brand-yellow text-brand-ink hover:bg-brand-gold">
                <Link href="/admin">
                  Abrir workspace
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
