import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";
import type { CategoryRow } from "@/services/category-service";

import { CategoryStatusForm } from "@/features/categories/components/category-status-form";

interface CategoryTableProps {
  categories: CategoryRow[];
  editId?: string;
}

export function CategoryTable({ categories, editId }: CategoryTableProps) {
  if (categories.length === 0) {
    return (
      <EmptyState
        title="Nenhuma categoria cadastrada ainda."
        description="Crie a primeira categoria para organizar o cardapio real da loja."
      />
    );
  }

  const activeCategories = categories.filter((category) => category.is_active).length;

  return (
    <section className="workspace-table-shell overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border/70 px-6 py-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Categorias
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            Estrutura do cardapio
          </h2>
          <div className="flex flex-wrap gap-2">
            <span className="metric-chip">{categories.length} entradas</span>
            <span className="metric-chip">{activeCategories} ativas</span>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/categorias?novo=1">Nova categoria</Link>
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-background/60 text-xs tracking-[0.18em] text-muted-foreground uppercase">
            <tr>
              <th className="px-6 py-4 font-medium">Categoria</th>
              <th className="px-6 py-4 font-medium">Slug</th>
              <th className="px-6 py-4 font-medium">Ordenacao</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Atualizada</th>
              <th className="px-6 py-4 font-medium text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => {
              const isEditing = editId === category.id;

              return (
                <tr
                  key={category.id}
                  className={`border-t border-border/70 align-top ${
                    isEditing ? "bg-brand-blue/6 dark:bg-white/4" : "hover:bg-background/34"
                  }`}
                >
                  <td className="px-6 py-5">
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">{category.name}</p>
                      <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                        {category.description ?? "Sem descricao operacional definida."}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 font-mono text-sm text-muted-foreground">
                      {category.slug}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm text-foreground">
                    {category.display_order}
                  </td>
                  <td className="px-6 py-5">
                    <Badge
                      variant="outline"
                      className={
                        category.is_active
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-border/70 bg-background/60 text-muted-foreground"
                      }
                    >
                      {category.is_active ? "Ativa" : "Inativa"}
                    </Badge>
                  </td>
                  <td className="px-6 py-5 text-sm text-muted-foreground">
                    {formatDateTime(category.updated_at)}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/categorias?edit=${category.id}`}>Editar</Link>
                      </Button>
                      <CategoryStatusForm
                        categoryId={category.id}
                        isActive={category.is_active}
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
