import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3, Sparkles } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
import { StorefrontProductCard } from "@/features/products/components/storefront-product-card";
import { formatPrepTimeLabel, getStorefrontProductSummary } from "@/features/products/utils";
import { siteConfig } from "@/config/site";
import { formatCurrency } from "@/lib/utils";
import { getStorefrontProductBySlug } from "@/services/storefront-service";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const productData = await getStorefrontProductBySlug(siteConfig.storeSlug, slug);

  if (!productData) {
    notFound();
  }

  const { product, relatedProducts, settings } = productData;

  return (
    <div className="section-space">
      <div className="page-shell space-y-6">
        <PageHeader
          eyebrow={product.categoryName}
          title={product.name}
          description={getStorefrontProductSummary(product)}
          actions={
            <>
              <Button variant="outline" asChild>
                <Link href="/cardapio">
                  <ArrowLeft />
                  Voltar ao cardapio
                </Link>
              </Button>
              <Button asChild className="bg-brand-yellow text-brand-ink hover:bg-brand-gold">
                <Link href="/checkout">
                  Ir para checkout
                  <ArrowRight />
                </Link>
              </Button>
            </>
          }
        />

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_340px]">
          <div className="surface-panel overflow-hidden p-0">
            <div className="overflow-hidden border-b border-border/70 bg-muted/20">
              {product.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="aspect-[16/8.8] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/8.8] items-center justify-center text-sm text-muted-foreground">
                  Imagem do produto ainda nao publicada
                </div>
              )}
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-brand-blue/20 bg-brand-blue/10 text-brand-blue dark:text-white"
                >
                  {product.categoryName}
                </Badge>
                {product.isFeatured ? (
                  <Badge
                    variant="outline"
                    className="border-brand-yellow/35 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow"
                  >
                    <Sparkles className="size-4" />
                    destaque da loja
                  </Badge>
                ) : null}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="site-stat-card p-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Preco
                  </p>
                  <p className="mt-3 font-heading text-3xl font-semibold text-foreground">
                    {formatCurrency(product.price)}
                  </p>
                </div>
                <div className="site-stat-card p-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Preparo
                  </p>
                  <p className="mt-3 font-heading text-3xl font-semibold text-foreground">
                    {formatPrepTimeLabel(product.prepTimeMinutes)}
                  </p>
                </div>
                <div className="site-stat-card p-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Tipo
                  </p>
                  <p className="mt-3 font-heading text-3xl font-semibold text-foreground">
                    {product.isFeatured ? "Premium" : "Direto"}
                  </p>
                </div>
              </div>

              <div className="site-grid-shell mt-4 p-5">
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  Descricao
                </p>
                <p className="mt-3 text-sm leading-8 text-muted-foreground">
                  {product.description ?? getStorefrontProductSummary(product)}
                </p>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="site-form-shell p-6">
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-lg border border-brand-yellow/25 bg-brand-yellow/12 text-brand-ink">
                    <Clock3 className="size-5" />
                  </span>
                  <div>
                    <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                      Acao principal
                    </p>
                    <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                      Adicionar ao carrinho
                    </h2>
                  </div>
                </div>

                <AddToCartButton
                  fullWidth
                  label="Adicionar agora"
                  product={{
                    id: product.id,
                    slug: product.slug,
                    name: product.name,
                    imageUrl: product.imageUrl,
                    price: product.price,
                    categoryName: product.categoryName,
                    prepTimeMinutes: product.prepTimeMinutes,
                  }}
                />
              </div>
            </div>

            <div className="site-grid-shell p-5">
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Politica do checkout
              </p>
              <div className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
                <p>
                  Pedido minimo:{" "}
                  <span className="font-semibold text-foreground">
                    {formatCurrency(settings?.minimumOrderAmount ?? 0)}
                  </span>
                </p>
                {settings?.checkoutNote ? <p>{settings.checkoutNote}</p> : null}
              </div>
            </div>
          </aside>
        </section>

        {relatedProducts.length > 0 ? (
          <section className="space-y-4">
            <div className="site-filter-shell flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  Continuar comprando
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                  Produtos relacionados
                </h2>
              </div>
              <Button variant="outline" asChild>
                <Link href="/cardapio">Ver catalogo completo</Link>
              </Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              {relatedProducts.map((relatedProduct, index) => (
                <StorefrontProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  index={index}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
