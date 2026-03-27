import { AdminFormDrawer } from "@/components/shared/admin-form-drawer";
import Link from "next/link";

import { CategoryForm } from "@/features/categories/components/category-form";
import { CategoryTable } from "@/features/categories/components/category-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { readSearchParam } from "@/lib/db/search-params";
import { getServerClient } from "@/lib/supabase/server";
import {
  getCategoryById,
  listCategoriesByStore,
} from "@/services/category-service";

export default async function AdminCategoriesPage({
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

  const [categories, editingCategory] = await Promise.all([
    listCategoriesByStore(supabase, admin.store.id),
    editId ? getCategoryById(supabase, editId, admin.store.id) : null,
  ]);

  const stats = [
    {
      label: "Categorias totais",
      value: categories.length,
      detail: "Estrutura cadastrada na loja atual.",
    },
    {
      label: "Categorias ativas",
      value: categories.filter((category) => category.is_active).length,
      detail: "Visiveis para catalogo e jornada comercial.",
    },
    {
      label: "Primeira dobra",
      value:
        categories.slice(0, 3).map((category) => category.name).join(" - ") ||
        "Sem curadoria",
      detail: "Sequencia principal da experiencia no cardapio.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Categorias"
        title="Curadoria real do cardapio com dados persistidos na loja."
        description="Listagem, criacao, edicao e ativacao das categorias agora acontecem diretamente no Supabase com foco em operacao profissional."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/admin/produtos">Abrir produtos</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/categorias?novo=1">Nova categoria</Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-4 lg:grid-cols-3">
        {stats.map((item) => (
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

      <CategoryTable categories={categories} editId={editId} />

      <AdminFormDrawer
        open={isDrawerOpen}
        closeHref="/admin/categorias"
        title={editingCategory ? `Editar ${editingCategory.name}` : "Nova categoria"}
        description={
          editingCategory
            ? "Ajuste a leitura do cardapio sem comprimir a listagem principal."
            : "Crie uma nova categoria em um fluxo mais limpo, mantendo a curadoria visivel na tela principal."
        }
      >
        <CategoryForm
          initialCategory={editingCategory}
          variant="drawer"
          closeHref="/admin/categorias"
        />
      </AdminFormDrawer>
    </div>
  );
}
