"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { upsertProductAction } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ActionSubmitButton } from "@/features/shared/components/action-submit-button";
import { initialActionState } from "@/features/shared/action-state";
import type { CategoryRow } from "@/services/category-service";
import type { ProductRow } from "@/services/product-service";

interface ProductFormProps {
  categories: CategoryRow[];
  initialProduct?: ProductRow | null;
  variant?: "panel" | "drawer";
  closeHref?: string;
}

const selectClassName =
  "flex h-11 w-full rounded-2xl border border-input bg-background/70 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function ProductForm({
  categories,
  initialProduct,
  variant = "panel",
  closeHref = "/admin/produtos",
}: ProductFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(upsertProductAction, initialActionState);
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
      router.replace("/admin/produtos");
      router.refresh();
      return;
    }

    toast.error(state.message);
  }, [router, state.message, state.status]);

  const values = useMemo(
    () => ({
      categoryId: String(
        state.values?.categoryId ?? initialProduct?.category_id ?? categories[0]?.id ?? "",
      ),
      name: String(state.values?.name ?? initialProduct?.name ?? ""),
      slug: String(state.values?.slug ?? initialProduct?.slug ?? ""),
      shortDescription: String(
        state.values?.shortDescription ?? initialProduct?.short_description ?? "",
      ),
      description: String(
        state.values?.description ?? initialProduct?.description ?? "",
      ),
      imageUrl: String(state.values?.imageUrl ?? initialProduct?.image_url ?? ""),
      price: Number(state.values?.price ?? initialProduct?.base_price ?? 0),
      prepTimeMinutes: Number(
        state.values?.prepTimeMinutes ?? initialProduct?.prep_time_minutes ?? 8,
      ),
      sortOrder: Number(
        state.values?.sortOrder ?? initialProduct?.display_order ?? 0,
      ),
      isActive: Boolean(state.values?.isActive ?? initialProduct?.is_active ?? true),
      isFeatured: Boolean(
        state.values?.isFeatured ?? initialProduct?.is_featured ?? false,
      ),
    }),
    [
      categories,
      initialProduct?.base_price,
      initialProduct?.category_id,
      initialProduct?.description,
      initialProduct?.display_order,
      initialProduct?.image_url,
      initialProduct?.is_active,
      initialProduct?.is_featured,
      initialProduct?.name,
      initialProduct?.prep_time_minutes,
      initialProduct?.short_description,
      initialProduct?.slug,
      state.values,
    ],
  );

  const formKey = `${initialProduct?.id ?? "new"}:${values.isActive}:${values.isFeatured}`;

  const content = (
    <ProductFormFields
      key={formKey}
      categories={categories}
      closeHref={closeHref}
      formAction={formAction}
      fieldErrors={state.fieldErrors}
      initialProductId={initialProduct?.id}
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
            {initialProduct ? "Editar produto" : "Novo produto"}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            {initialProduct ? initialProduct.name : "Cadastrar item real"}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Defina posicionamento comercial, narrativa de produto, precificacao e
            sinais de destaque com a mesma base usada no catalogo publico e no
            checkout.
          </p>
        </div>

        {content}
      </div>
    </section>
  );
}

function ProductFormFields({
  categories,
  closeHref,
  formAction,
  fieldErrors,
  initialProductId,
  values,
}: {
  categories: CategoryRow[];
  closeHref: string;
  formAction: (payload: FormData) => void;
  fieldErrors: Record<string, string[] | undefined> | undefined;
  initialProductId?: string;
  values: {
    categoryId: string;
    name: string;
    slug: string;
    shortDescription: string;
    description: string;
    imageUrl: string;
    price: number;
    prepTimeMinutes: number;
    sortOrder: number;
    isActive: boolean;
    isFeatured: boolean;
  };
}) {
  const [isActive, setIsActive] = useState(values.isActive);
  const [isFeatured, setIsFeatured] = useState(values.isFeatured);

  return (
    <form action={formAction} className="space-y-5">
      {initialProductId ? <input type="hidden" name="id" value={initialProductId} /> : null}
      <input type="hidden" name="isActive" value={String(isActive)} />
      <input type="hidden" name="isFeatured" value={String(isFeatured)} />

      <div className="space-y-2">
        <Label htmlFor="product-category">Categoria</Label>
        <select
          id="product-category"
          name="categoryId"
          defaultValue={values.categoryId}
          aria-invalid={Boolean(fieldErrors?.categoryId?.length)}
          className={selectClassName}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {fieldErrors?.categoryId?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.categoryId[0]}</p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="product-name">Nome</Label>
          <Input
            id="product-name"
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
          <Label htmlFor="product-slug">Slug</Label>
          <Input
            id="product-slug"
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
      </div>

      <div className="space-y-2">
        <Label htmlFor="product-short-description">Resumo comercial</Label>
        <Input
          id="product-short-description"
          name="shortDescription"
          defaultValue={values.shortDescription}
          aria-invalid={Boolean(fieldErrors?.shortDescription?.length)}
          className="h-11 rounded-2xl bg-background/70"
        />
        {fieldErrors?.shortDescription?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.shortDescription[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="product-description">Descricao completa</Label>
        <Textarea
          id="product-description"
          name="description"
          defaultValue={values.description}
          aria-invalid={Boolean(fieldErrors?.description?.length)}
          className="min-h-28 rounded-2xl bg-background/70"
        />
        {fieldErrors?.description?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.description[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="product-image-url">Imagem</Label>
        <Input
          id="product-image-url"
          name="imageUrl"
          type="url"
          defaultValue={values.imageUrl}
          aria-invalid={Boolean(fieldErrors?.imageUrl?.length)}
          className="h-11 rounded-2xl bg-background/70"
          placeholder="https://..."
        />
        {fieldErrors?.imageUrl?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.imageUrl[0]}</p>
        ) : null}
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-background/55">
          {values.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={values.imageUrl}
              alt={values.name || "Preview do produto"}
              className="h-44 w-full object-cover"
            />
          ) : (
            <div className="flex h-44 items-center justify-center px-6 text-center text-sm leading-7 text-muted-foreground">
              Adicione uma URL de imagem para reforcar a vitrine do item.
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="product-price">Preco de venda</Label>
          <Input
            id="product-price"
            name="price"
            type="number"
            min={0}
            step="0.01"
            defaultValue={values.price}
            aria-invalid={Boolean(fieldErrors?.price?.length)}
            className="h-11 rounded-2xl bg-background/70"
          />
          {fieldErrors?.price?.[0] ? (
            <p className="text-sm text-rose-500">{fieldErrors.price[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="product-prep-time">Preparo (min)</Label>
          <Input
            id="product-prep-time"
            name="prepTimeMinutes"
            type="number"
            min={1}
            defaultValue={values.prepTimeMinutes}
            aria-invalid={Boolean(fieldErrors?.prepTimeMinutes?.length)}
            className="h-11 rounded-2xl bg-background/70"
          />
          {fieldErrors?.prepTimeMinutes?.[0] ? (
            <p className="text-sm text-rose-500">{fieldErrors.prepTimeMinutes[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="product-order">Ordem do cardapio</Label>
          <Input
            id="product-order"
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
      </div>

      <div className="grid gap-4">
        <div className="rounded-2xl border border-border/70 bg-background/60 px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-foreground">Produto ativo</p>
              <p className="text-sm text-muted-foreground">
                Mantem o item publicado no fluxo comercial.
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
          <div className="mt-4 rounded-2xl border border-dashed border-border/70 bg-background/40 px-3 py-3 text-sm text-muted-foreground">
            Status atual:{" "}
            <span className="font-medium text-foreground">
              {isActive ? "Disponivel para venda" : "Fora de circulacao"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-background/60 px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-foreground">Destaque premium</p>
              <p className="text-sm text-muted-foreground">
                Marca o produto como vitrine de alto valor percebido.
              </p>
            </div>
            <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
          </div>
          <div className="mt-4 rounded-2xl border border-dashed border-border/70 bg-background/40 px-3 py-3 text-sm text-muted-foreground">
            Vitrine:{" "}
            <span className="font-medium text-foreground">
              {isFeatured ? "Item aparece como destaque da marca" : "Item segue sem destaque"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" asChild>
          <Link href={closeHref}>Cancelar</Link>
        </Button>
        <ActionSubmitButton
          idleLabel={initialProductId ? "Salvar produto" : "Criar produto"}
          pendingLabel={initialProductId ? "Salvando..." : "Criando..."}
          className="w-full sm:w-auto"
        />
      </div>
    </form>
  );
}
