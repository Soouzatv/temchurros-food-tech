import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { CategoryRow } from "@/services/category-service";
import type { ProductRow } from "@/services/product-service";

import { ProductStatusForm } from "@/features/products/components/product-status-form";

interface ProductTableProps {
  products: ProductRow[];
  categories: CategoryRow[];
  editId?: string;
}

export function ProductTable({ products, categories, editId }: ProductTableProps) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="Nenhum produto cadastrado ainda."
        description="Cadastre o primeiro produto real para alimentar cardapio, checkout e operacao."
      />
    );
  }

  const categoryMap = new Map(categories.map((category) => [category.id, category.name]));
  const activeProducts = products.filter((product) => product.is_active).length;
  const featuredProducts = products.filter((product) => product.is_featured).length;

  return (
    <section className="workspace-table-shell overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border/70 px-6 py-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Produtos
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            Mix comercial ativo
          </h2>
          <div className="flex flex-wrap gap-2">
            <span className="metric-chip">{activeProducts} ativos</span>
            <span className="metric-chip">{featuredProducts} em destaque</span>
            <span className="metric-chip">{categories.length} categorias conectadas</span>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/produtos?novo=1">Novo produto</Link>
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-background/60 text-xs tracking-[0.18em] text-muted-foreground uppercase">
            <tr>
              <th className="px-6 py-4 font-medium">Produto</th>
              <th className="px-6 py-4 font-medium">Categoria</th>
              <th className="px-6 py-4 font-medium">Preco</th>
              <th className="px-6 py-4 font-medium">Ordem</th>
              <th className="px-6 py-4 font-medium">Flags</th>
              <th className="px-6 py-4 font-medium">Atualizado</th>
              <th className="px-6 py-4 font-medium text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const isEditing = editId === product.id;

              return (
                <tr
                  key={product.id}
                  className={`border-t border-border/70 align-top ${
                    isEditing ? "bg-brand-blue/6 dark:bg-white/4" : "hover:bg-background/34"
                  }`}
                >
                  <td className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <div className="size-16 overflow-hidden rounded-2xl border border-border/70 bg-background/60">
                        {product.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center px-2 text-center text-[0.68rem] leading-4 text-muted-foreground">
                            sem imagem
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                          {product.short_description ??
                            product.description ??
                            "Sem descricao comercial definida."}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-sm text-foreground">
                    {categoryMap.get(product.category_id ?? "") ?? "Sem categoria"}
                  </td>
                  <td className="px-6 py-5 text-sm text-foreground">
                    {formatCurrency(product.base_price)}
                  </td>
                  <td className="px-6 py-5 text-sm text-foreground">
                    {product.display_order}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <Badge
                        variant="outline"
                        className={
                          product.is_active
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-border/70 bg-background/60 text-muted-foreground"
                        }
                      >
                        {product.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                      {product.is_featured ? (
                        <Badge
                          variant="outline"
                          className="border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow"
                        >
                          Destaque
                        </Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-sm text-muted-foreground">
                    {formatDateTime(product.updated_at)}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/produtos?edit=${product.id}`}>Editar</Link>
                      </Button>
                      <ProductStatusForm
                        productId={product.id}
                        isActive={product.is_active}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
