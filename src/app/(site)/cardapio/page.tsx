import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Search, SlidersHorizontal, Sparkles } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { StorefrontProductCard } from "@/features/products/components/storefront-product-card";
import { getStorefrontCatalogBySlug } from "@/services/storefront-service";

export const dynamic = "force-dynamic";

function normalizeParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

export default async function CardapioPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; categoria?: string | string[] }>;
}) {
  const [{ q, categoria }, catalog] = await Promise.all([
    searchParams,
    getStorefrontCatalogBySlug(siteConfig.storeSlug),
  ]);

  if (!catalog) {
    notFound();
  }

  const rawQuery = normalizeParam(q).trim();
  const query = rawQuery.toLowerCase();
  const selectedCategorySlug = normalizeParam(categoria).trim().toLowerCase();

  const filteredCategories = catalog.categories
    .filter((category) =>
      selectedCategorySlug ? category.slug === selectedCategorySlug : true,
    )
    .map((category) => {
      const products = category.products.filter((product) => {
        if (!query) {
          return true;
        }

        const haystack = [
          product.name,
          product.shortDescription,
          product.description,
          category.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(query);
      });

      return {
        ...category,
        products,
      };
    })
    .filter((category) => category.products.length > 0);

  const visibleProductCount = filteredCategories.reduce(
    (count, category) => count + category.products.length,
    0,
  );

  const featuredProducts = catalog.featuredProducts.filter((product) => {
    if (
      selectedCategorySlug &&
      product.categorySlug.toLowerCase() !== selectedCategorySlug
    ) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [product.name, product.shortDescription, product.description]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });

  const hasFilters = Boolean(query || selectedCategorySlug);

  return (
    <div className="section-space">
      <div className="page-shell space-y-6">
        <PageHeader
          eyebrow={`${catalog.store.name} ao vivo`}
          title="Cardapio da loja com categorias, busca e vitrine atualizadas em tempo real."
          description={
            hasFilters
              ? `Mostrando ${visibleProductCount} item(ns) para os filtros aplicados.`
              : "Explore sabores, combos e bebidas com filtros rapidos e informacoes atualizadas da loja."
          }
          actions={
            <Button variant="outline" asChild>
              <Link href="/checkout">
                Abrir carrinho
                <ArrowRight />
              </Link>
            </Button>
          }
        />

        <section className="site-filter-shell grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <form action="/cardapio" className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_auto]">
            <div className="space-y-2">
              <label className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Busca
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-background px-3">
                <Search className="size-4 text-muted-foreground" />
                <input
                  type="search"
                  name="q"
                  defaultValue={rawQuery}
                  placeholder="Buscar sabor, combo ou bebida"
                  className="h-11 w-full bg-transparent text-sm text-foreground outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Categoria
              </label>
              <select
                name="categoria"
                defaultValue={selectedCategorySlug}
                className="h-11 w-full rounded-lg border border-border/70 bg-background px-3 text-sm text-foreground outline-none"
              >
                <option value="">Todas</option>
                {catalog.categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              <Button type="submit" className="bg-brand-yellow text-brand-ink hover:bg-brand-gold">
                <SlidersHorizontal className="size-4" />
                Filtrar
              </Button>
              {hasFilters ? (
                <Button variant="outline" asChild>
                  <Link href="/cardapio">Limpar</Link>
                </Button>
              ) : null}
            </div>
          </form>

          <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <div className="site-stat-card p-4">
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Categorias visiveis
              </p>
              <p className="mt-3 font-heading text-2xl font-semibold text-foreground">
                {filteredCategories.length}
              </p>
            </div>
            <div className="site-stat-card p-4">
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Itens encontrados
              </p>
              <p className="mt-3 font-heading text-2xl font-semibold text-foreground">
                {visibleProductCount}
              </p>
            </div>
            <div className="site-stat-card p-4">
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Destaques ativos
              </p>
              <p className="mt-3 font-heading text-2xl font-semibold text-foreground">
                {featuredProducts.length}
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {catalog.categories.map((category) => {
            const active = selectedCategorySlug === category.slug;
            const href = query
              ? `/cardapio?q=${encodeURIComponent(rawQuery)}&categoria=${category.slug}`
              : `/cardapio?categoria=${category.slug}`;

            return (
              <Link
                key={category.id}
                href={href}
                className={`site-grid-shell p-5 transition ${
                  active ? "border-brand-blue/30 bg-brand-blue/8" : ""
                }`}
              >
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  categoria
                </p>
                <h2 className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground">
                  {category.name}
                </h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {category.description ?? "Categoria ativa no catalogo."}
                </p>
                <p className="mt-4 text-sm font-medium text-foreground">
                  {category.products.length} item(ns) publicados
                </p>
              </Link>
            );
          })}
        </section>

        {featuredProducts.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  Destaques
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                  Curadoria premium da vitrine
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-yellow/35 bg-brand-yellow/12 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-brand-ink uppercase">
                <Sparkles className="size-4" />
                em destaque
              </span>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              {featuredProducts.map((product, index) => (
                <StorefrontProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </section>
        ) : null}

        {filteredCategories.length === 0 ? (
          <EmptyState
            title="Nenhum item encontrado com esse filtro."
            description="Tente outro termo, limpe a categoria selecionada ou volte para o catalogo completo."
            actionLabel="Limpar filtros"
            actionHref="/cardapio"
          />
        ) : (
          <div className="space-y-8">
            {filteredCategories.map((category) => (
              <section key={category.id} className="space-y-4">
                <div className="site-filter-shell flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                      categoria ativa
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                      {category.name}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
                      {category.description ?? "Selecao ativa na frente publica da loja."}
                    </p>
                  </div>
                  <span className="rounded-full border border-border/70 bg-background px-4 py-2 text-sm text-muted-foreground">
                    {category.products.length} item(ns)
                  </span>
                </div>

                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                  {category.products.map((product, index) => (
                    <StorefrontProductCard key={product.id} product={product} index={index} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
