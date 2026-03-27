"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { upsertCouponAction } from "@/actions/coupons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ActionSubmitButton } from "@/features/shared/components/action-submit-button";
import { initialActionState } from "@/features/shared/action-state";
import type { CouponRowWithStats } from "@/services/coupon-service";

const selectClassName =
  "flex h-11 w-full rounded-2xl border border-input bg-background/70 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

interface CouponFormProps {
  initialCoupon?: CouponRowWithStats | null;
  variant?: "panel" | "drawer";
  closeHref?: string;
}

function toDateTimeLocal(value: string | null | undefined) {
  if (!value) {
    return "";
  }

  return value.slice(0, 16);
}

export function CouponForm({
  initialCoupon,
  variant = "panel",
  closeHref = "/admin/cupons",
}: CouponFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(upsertCouponAction, initialActionState);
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
      router.replace("/admin/cupons");
      router.refresh();
      return;
    }

    toast.error(state.message);
  }, [router, state.message, state.status]);

  const values = useMemo(
    () => ({
      code: String(state.values?.code ?? initialCoupon?.code ?? ""),
      title: String(state.values?.title ?? initialCoupon?.title ?? ""),
      description: String(state.values?.description ?? initialCoupon?.description ?? ""),
      discountType: String(
        state.values?.discountType ?? initialCoupon?.discount_type ?? "percentage",
      ),
      discountValue: Number(
        state.values?.discountValue ?? initialCoupon?.discount_value ?? 10,
      ),
      minimumOrderAmount: Number(
        state.values?.minimumOrderAmount ?? initialCoupon?.minimum_order_amount ?? 0,
      ),
      usageLimit: Number(state.values?.usageLimit ?? initialCoupon?.usage_limit ?? 0),
      startsAt: String(state.values?.startsAt ?? toDateTimeLocal(initialCoupon?.starts_at)),
      endsAt: String(state.values?.endsAt ?? toDateTimeLocal(initialCoupon?.ends_at)),
      isActive: Boolean(state.values?.isActive ?? initialCoupon?.is_active ?? true),
    }),
    [initialCoupon, state.values],
  );

  const content = (
    <CouponFormFields
      closeHref={closeHref}
      fieldErrors={state.fieldErrors}
      formAction={formAction}
      initialCouponId={initialCoupon?.id}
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
            {initialCoupon ? "Editar cupom" : "Novo cupom"}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            {initialCoupon ? initialCoupon.code : "Criar campanha promocional"}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Configure regras reais de desconto com validade, minimo de pedido e limite de uso.
          </p>
        </div>

        {content}
      </div>
    </section>
  );
}

function CouponFormFields({
  closeHref,
  values,
  fieldErrors,
  formAction,
  initialCouponId,
}: {
  closeHref: string;
  values: {
    code: string;
    title: string;
    description: string;
    discountType: string;
    discountValue: number;
    minimumOrderAmount: number;
    usageLimit: number;
    startsAt: string;
    endsAt: string;
    isActive: boolean;
  };
  fieldErrors: Record<string, string[] | undefined> | undefined;
  formAction: (payload: FormData) => void;
  initialCouponId?: string;
}) {
  const [isActive, setIsActive] = useState(values.isActive);

  return (
    <form action={formAction} className="space-y-5">
      {initialCouponId ? <input type="hidden" name="id" value={initialCouponId} /> : null}
      <input type="hidden" name="isActive" value={String(isActive)} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Codigo" name="code" defaultValue={values.code} errors={fieldErrors} />
        <Field label="Titulo" name="title" defaultValue={values.title} errors={fieldErrors} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descricao</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={values.description}
          className="min-h-24 rounded-2xl bg-background/70"
        />
        {fieldErrors?.description?.[0] ? (
          <p className="text-sm text-rose-500">{fieldErrors.description[0]}</p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="discountType">Tipo de desconto</Label>
          <select id="discountType" name="discountType" defaultValue={values.discountType} className={selectClassName}>
            <option value="percentage">Percentual</option>
            <option value="fixed">Valor fixo</option>
          </select>
        </div>
        <Field
          label="Valor do desconto"
          name="discountValue"
          type="number"
          step="0.01"
          defaultValue={values.discountValue}
          errors={fieldErrors}
        />
        <Field
          label="Pedido minimo"
          name="minimumOrderAmount"
          type="number"
          step="0.01"
          defaultValue={values.minimumOrderAmount}
          errors={fieldErrors}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field
          label="Limite de uso"
          name="usageLimit"
          type="number"
          defaultValue={values.usageLimit || ""}
          errors={fieldErrors}
        />
        <Field
          label="Inicio"
          name="startsAt"
          type="datetime-local"
          defaultValue={values.startsAt}
          errors={fieldErrors}
        />
        <Field
          label="Fim"
          name="endsAt"
          type="datetime-local"
          defaultValue={values.endsAt}
          errors={fieldErrors}
        />
      </div>

      <div className="rounded-2xl border border-border/70 bg-background/60 px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-foreground">Cupom ativo</p>
            <p className="text-sm text-muted-foreground">
              Cupom inativo deixa de ser aceito no checkout, mas permanece no historico.
            </p>
          </div>
          <Switch checked={isActive} onCheckedChange={setIsActive} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" asChild>
          <Link href={closeHref}>Cancelar</Link>
        </Button>
        <ActionSubmitButton
          idleLabel={initialCouponId ? "Salvar cupom" : "Criar cupom"}
          pendingLabel={initialCouponId ? "Salvando..." : "Criando..."}
          className="w-full sm:w-auto"
        />
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  errors,
  type = "text",
  step,
}: {
  label: string;
  name: string;
  defaultValue: string | number;
  errors: Record<string, string[] | undefined> | undefined;
  type?: string;
  step?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        step={step}
        defaultValue={defaultValue}
        className="h-11 rounded-2xl bg-background/70"
      />
      {errors?.[name]?.[0] ? <p className="text-sm text-rose-500">{errors[name]?.[0]}</p> : null}
    </div>
  );
}
