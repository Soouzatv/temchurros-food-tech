import { AdminFormDrawer } from "@/components/shared/admin-form-drawer";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { ProductForm } from "@/features/products/components/product-form";
import { ProductTable } from "@/features/products/components/product-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { readSearchParam } from "@/lib/db/search-params";
import { getServerClient } from "@/lib/supabase/server";
import { listCategoriesByStore } from "@/services/category-service";
import {
  getProductById,
  listProductsByStore,
} from "@/services/product-service";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireWorkspaceAdmin();
  const supabase = await getServerClient();
  const resolvedSearchParams = await searchParams;
  const editId = readSearchParam(resolvedSearchParams.edit);
  const createMode = readSearchParam(resolvedSearchParams.novo) === "1";
  const isDrawerOpen = createMode || Boolean(editId);

  const [categories, products, editingProduct] = await Promise.all([
    listCategoriesByStore(supabase, admin.store.id),
    listProductsByStore(supabase, admin.store.id),
    editId ? getProductById(supabase, editId, admin.store.id) : null,
  ]);

  const stats = [
    {
      label: "Produtos totais",
      value: products.length,
      detail: "Itens sincronizados com o catalogo e checkout.",
    },
    {
      label: "Destaques",
      value: products.filter((product) => product.is_featured).length,
      detail: "Produtos puxando valor percebido e vitrine.",
    },
    {
      label: "Categorias com item",
      value: new Set(products.map((product) => product.category_id).filter(Boolean)).size,
      detail: "Cobertura atual do mix comercial.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Produtos"
        title="CRUD real de produtos conectado ao Supabase."
        description="Preco, descricao, imagem, destaque, ordem e categoria agora saem do banco com validacao forte e fluxo pronto para evoluir."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/admin/categorias">Gerir categorias</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/produtos?novo=1">Novo produto</Link>
            </Button>
          </>
        }
      />

      {categories.length === 0 ? (
        <EmptyState
          title="Crie uma categoria antes de cadastrar produtos."
          description="O produto precisa nascer vinculado a uma categoria real da loja para manter o dominio consistente."
          actionLabel="Ir para categorias"
          actionHref="/admin/categorias"
        />
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {stats.map((item) => (
              <Card key={item.label} className="workspace-stat-card border-border/60">
                <CardContent className="pt-6">
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    {item.label}
                  </p>
                  <p className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground">
                    {item.value}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {item.detail}
                  </p>
                </CardContent>
              </Card>
            ))}
          </section>

          <ProductTable products={products} categories={categories} editId={editId} />

          <AdminFormDrawer
            open={isDrawerOpen}
            closeHref="/admin/produtos"
            title={editingProduct ? `Editar ${editingProduct.name}` : "Novo produto"}
            description={
              editingProduct
                ? "Atualize preco, vitrine, imagem, disponibilidade e posicionamento sem perder o contexto da lista."
                : "Cadastre um novo item sem comprometer a leitura da lista principal. O produto entra no mesmo fluxo real do catalogo e do checkout."
            }
          >
            <ProductForm
              categories={categories}
              initialProduct={editingProduct}
              variant="drawer"
              closeHref="/admin/produtos"
            />
          </AdminFormDrawer>
        </>
      )}
    </div>
  );
}
