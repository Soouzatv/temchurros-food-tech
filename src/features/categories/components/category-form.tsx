"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { upsertCategoryAction } from "@/actions/categories";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ActionSubmitButton } from "@/features/shared/components/action-submit-button";
import { initialActionState } from "@/features/shared/action-state";
import type { CategoryRow } from "@/services/category-service";

interface CategoryFormProps {
  initialCategory?: CategoryRow | null;
  variant?: "panel" | "drawer";
  closeHref?: string;
}

export function CategoryForm({
  initialCategory,
  variant = "panel",
  closeHref = "/admin/categorias",
}: CategoryFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(upsertCategoryAction, initialActionState);
  const lastToastKey = useRef<string>("");

  useEffect(() => {
    if (!state.message) {
      return;
    }

    const toastKey = `${state.status}:${state.message}`;

    if (lastToastKey.current === toastKey) {
      return;
    }

    lastToastKey.current = toastKey;

    if (state.status === "success") {
      toast.success(state.message);
      router.replace("/admin/categorias");
      router.refresh();
      return;
    }

    toast.error(state.message);
  }, [router, state.message, state.status]);

  const values = useMemo(
    () => ({
      name: String(state.values?.name ?? initialCategory?.name ?? ""),
      slug: String(state.values?.slug ?? initialCategory?.slug ?? ""),
      description: String(
        state.values?.description ?? initialCategory?.description ?? "",
      ),
      sortOrder: Number(
        state.values?.sortOrder ?? initialCategory?.display_order ?? 0,
      ),
      isActive: Boolean(state.values?.isActive ?? initialCategory?.is_active ?? true),
    }),
    [
      initialCategory?.description,
      initialCategory?.display_order,
      initialCategory?.is_active,
      initialCategory?.name,
      initialCategory?.slug,
      state.values,
    ],
  );

  const formKey = `${initialCategory?.id ?? "new"}:${values.isActive}`;

  const content = (
    <CategoryFormFields
      key={formKey}
      closeHref={closeHref}
      formAction={formAction}
      fieldErrors={state.fieldErrors}
      initialCategoryId={initialCategory?.id}
      values={values}
    />
  );

  if (variant === "drawer") {
    return content;
  }

  return (
    <section className="workspace-form-shell p-6">
      <div className="space-y-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            {initialCategory ? "Editar categoria" : "Nova categoria"}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            {initialCategory ? initialCategory.name : "Cadastrar nova entrada"}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Ajuste nome, slug, descricao e ordem visual com foco em leitura do
            cardapio e consistencia operacional.
          </p>
        </div>

        {content}
      </div>
    </section>
  );
}

function CategoryFormFields({
  closeHref,
  formAction,
  fieldErrors,
  initialCategoryId,
  values,
}: {
  closeHref: string;
  formAction: (payload: FormData) => void;
  fieldErrors: Record<string, string[] | undefined> | undefined;
  initialCategoryId?: string;
  values: {
    name: string;
    slug: string;
    description: string;
    sortOrder: number;
    isActive: boolean;
  };
}) {
  const [isActive, setIsActive] = useState(values.isActive);

  return (
    <form action={formAction} className="space-y-5">
      {initialCategoryId ? <input type="hidden" name="id" value={initialCategoryId} /> : null}
      <input type="hidden" name="isActive" value={String(isActive)} />

      <div className="space-y-2">
        <Label htmlFor="category-name">Nome</Label>
        <Input
          id="category-name"
          name="name"
          defaultValue={values.name}
          aria-invalid={Boolean(fieldErrors?.name?.length)}
          className="h-11 rounded-2xl bg-background/70"
        />
        {fieldErrors?.name?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.name[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category-slug">Slug</Label>
        <Input
          id="category-slug"
          name="slug"
          defaultValue={values.slug}
          aria-invalid={Boolean(fieldErrors?.slug?.length)}
          className="h-11 rounded-2xl bg-background/70"
          placeholder="gerado-automaticamente-se-vazio"
        />
        {fieldErrors?.slug?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.slug[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category-description">Descricao</Label>
        <Textarea
          id="category-description"
          name="description"
          defaultValue={values.description}
          aria-invalid={Boolean(fieldErrors?.description?.length)}
          className="min-h-28 rounded-2xl bg-background/70"
        />
        {fieldErrors?.description?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.description[0]}</p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-2">
          <Label htmlFor="category-order">Ordem do cardapio</Label>
          <Input
            id="category-order"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={values.sortOrder}
            aria-invalid={Boolean(fieldErrors?.sortOrder?.length)}
            className="h-11 rounded-2xl bg-background/70"
          />
          {fieldErrors?.sortOrder?.[0] ? (
            <p className="text-sm text-rose-500">{fieldErrors.sortOrder[0]}</p>
          ) : null}
        </div>

        <div className="rounded-2xl border border-border/70 bg-background/60 px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-foreground">Categoria ativa</p>
              <p className="text-sm text-muted-foreground">
                Desligar a categoria remove itens da exposicao sem apagar dados.
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
          <div className="mt-4 rounded-2xl border border-dashed border-border/70 bg-background/40 px-3 py-3 text-sm text-muted-foreground">
            Preview de status:{" "}
            <span className="font-medium text-foreground">
              {isActive ? "Categoria visivel no cardapio" : "Categoria oculta da vitrine"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" asChild>
          <Link href={closeHref}>Cancelar</Link>
        </Button>
        <ActionSubmitButton
          idleLabel={initialCategoryId ? "Salvar categoria" : "Criar categoria"}
          pendingLabel={initialCategoryId ? "Salvando..." : "Criando..."}
          className="w-full sm:w-auto"
        />
      </div>
    </form>
  );
}
