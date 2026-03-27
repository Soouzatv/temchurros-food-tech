"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Mail,
  MapPinned,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Store,
  TicketPercent,
  Trash2,
  Truck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { submitCheckoutOrderAction } from "@/actions/orders";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/features/cart/cart-provider";
import type { CheckoutActionResult } from "@/features/checkout/types";
import { validateCheckoutSubmission } from "@/features/checkout/schemas";
import type { StorefrontProduct, StorefrontSettings } from "@/features/products/types";
import { formatCurrency } from "@/lib/utils";

type FieldErrors = Record<string, string[] | undefined>;

interface CheckoutExperienceProps {
  storeName: string;
  settings: StorefrontSettings | null;
  featuredProducts: StorefrontProduct[];
  deliveryFeeEstimate: number;
}

const inputClassName = "h-11 rounded-2xl bg-background/70";

function readFieldError(errors: FieldErrors, field: string) {
  return errors[field]?.[0];
}

export function CheckoutExperience({
  storeName,
  settings,
  featuredProducts,
  deliveryFeeEstimate,
}: CheckoutExperienceProps) {
  const router = useRouter();
  const {
    items,
    subtotal,
    totalItems,
    hydrated,
    removeItem,
    incrementItem,
    decrementItem,
    clearCart,
  } = useCart();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [resultState, setResultState] = useState<CheckoutActionResult>({ status: "idle" });
  const [fulfillmentMode, setFulfillmentMode] = useState<"delivery" | "pickup">(
    settings?.supportsDelivery ? "delivery" : "pickup",
  );
  const paymentMethod = "pix" as const;
  const [isPending, startTransition] = useTransition();

  const minimumOrderAmount = settings?.minimumOrderAmount ?? 0;
  const belowMinimum = subtotal > 0 && subtotal < minimumOrderAmount;
  const storeClosed = settings ? !settings.isOpen : false;
  const supportsDelivery = settings?.supportsDelivery ?? true;
  const supportsPickup = settings?.supportsPickup ?? true;
  const deliveryFeeAmount =
    fulfillmentMode === "delivery" ? settings?.baseDeliveryFee ?? deliveryFeeEstimate : 0;
  const totalEstimate = subtotal + deliveryFeeAmount;

  function clearFieldError(name: string) {
    if (!fieldErrors[name]) {
      return;
    }

    setFieldErrors((current) => ({
      ...current,
      [name]: undefined,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const payload = {
      customerName: String(formData.get("customerName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      fulfillmentMode,
      paymentMethod,
      postalCode: String(formData.get("postalCode") ?? ""),
      street: String(formData.get("street") ?? ""),
      number: String(formData.get("number") ?? ""),
      complement: String(formData.get("complement") ?? ""),
      neighborhood: String(formData.get("neighborhood") ?? ""),
      city: String(formData.get("city") ?? ""),
      state: String(formData.get("state") ?? ""),
      reference: String(formData.get("reference") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      couponCode: String(formData.get("couponCode") ?? ""),
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    };

    const parsed = validateCheckoutSubmission(payload);

    if (!parsed.success) {
      const nextErrors = parsed.error.flatten().fieldErrors;
      setFieldErrors(nextErrors);
      setResultState({
        status: "error",
        message: "Revise os campos destacados antes de concluir o pedido.",
      });
      toast.error("Revise os campos destacados antes de concluir o pedido.");
      return;
    }

    setFieldErrors({});
    setResultState({ status: "idle" });

    startTransition(async () => {
      const response = await submitCheckoutOrderAction(parsed.data);

      setResultState(response);
      setFieldErrors(response.fieldErrors ?? {});

      if (response.status === "success" && response.orderCode) {
        clearCart();
        toast.success(response.message ?? "Pedido criado com sucesso.");
        router.push(`/acompanhar/${response.orderCode}?pix=1`);
        router.refresh();
        return;
      }

      toast.error(response.message ?? "Nao foi possivel concluir o pedido.");
    });
  }

  if (!hydrated) {
    return (
      <Card className="surface-panel border-border/60">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Checkout
            </p>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
              Restaurando o carrinho salvo
            </h2>
            <p className="text-sm leading-7 text-muted-foreground">
              Estamos recuperando os itens da sua sessao para concluir o pedido.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="grid gap-4">
          <EmptyState
            title="Seu carrinho ainda esta vazio."
            description="Adicione itens do cardapio para seguir para o fechamento do pedido."
            actionLabel="Explorar cardapio"
            actionHref="/cardapio"
            icon={ShoppingBag}
          />

          <Card className="surface-panel-subtle border-border/60">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-white">
                  <Truck className="size-5" />
                </span>
                <div>
                  <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                    Checkout pronto para receber pedidos
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    Cliente, endereco, cupom, pagamento Pix e acompanhamento ja
                    estao conectados. Falta apenas colocar itens no carrinho.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="surface-panel border-border/60">
          <CardContent className="pt-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Sugestoes da casa
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                  Combine antes de fechar
                </h2>
              </div>

              <div className="space-y-3">
                {featuredProducts.slice(0, 3).map((product) => (
                  <div
                    key={product.id}
                    className="rounded-3xl border border-border/70 bg-background/55 px-4 py-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {product.categoryName}
                        </p>
                      </div>
                      <span className="font-heading text-lg font-semibold text-foreground">
                        {formatCurrency(product.price)}
                      </span>
                    </div>
                    <Button asChild variant="outline" className="mt-4 w-full">
                      <Link href={`/cardapio/${product.slug}`}>Ver produto</Link>
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-4">
        <Card className="surface-panel-subtle border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Itens do pedido
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                  {totalItems} item(ns) em {storeName}
                </h2>
              </div>
              <Button type="button" variant="outline" onClick={clearCart}>
                Limpar carrinho
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {items.map((item) => (
            <Card key={item.id} className="surface-panel border-border/60">
              <CardContent className="pt-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="size-20 overflow-hidden rounded-3xl border border-border/70 bg-background/60">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          Sem imagem
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className="border-brand-blue/20 bg-brand-blue/10 text-brand-blue dark:text-white"
                        >
                          {item.categoryName}
                        </Badge>
                        {item.prepTimeMinutes ? (
                          <Badge variant="outline">{item.prepTimeMinutes} min</Badge>
                        ) : null}
                      </div>
                      <div>
                        <p className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                          {item.name}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatCurrency(item.price)} por unidade
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-4 sm:items-end">
                    <div className="flex items-center gap-2 rounded-full border border-border/70 bg-background/60 p-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        className="rounded-full"
                        onClick={() => decrementItem(item.id)}
                      >
                        <Minus />
                      </Button>
                      <span className="min-w-10 text-center text-sm font-semibold text-foreground">
                        {item.quantity}
                      </span>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        className="rounded-full"
                        onClick={() => incrementItem(item.id)}
                      >
                        <Plus />
                      </Button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-heading text-2xl font-semibold text-foreground">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        className="rounded-full"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        <fieldset disabled={isPending} className="grid gap-4">
          <Card className="surface-panel border-border/60">
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Identificacao
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                    Dados para abrir o pedido
                  </h2>
                </div>

                <div className="grid gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="customer-name">Nome do cliente</Label>
                    <Input
                      id="customer-name"
                      name="customerName"
                      className={inputClassName}
                      aria-invalid={Boolean(readFieldError(fieldErrors, "customerName"))}
                      onChange={() => clearFieldError("customerName")}
                    />
                    {readFieldError(fieldErrors, "customerName") ? (
                      <p className="text-sm text-rose-500">
                        {readFieldError(fieldErrors, "customerName")}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="customer-phone">Telefone</Label>
                      <Input
                        id="customer-phone"
                        name="phone"
                        className={inputClassName}
                        placeholder="11999998888"
                        aria-invalid={Boolean(readFieldError(fieldErrors, "phone"))}
                        onChange={() => clearFieldError("phone")}
                      />
                      {readFieldError(fieldErrors, "phone") ? (
                        <p className="text-sm text-rose-500">
                          {readFieldError(fieldErrors, "phone")}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customer-email">E-mail para comprovante Pix</Label>
                      <Input
                        id="customer-email"
                        name="email"
                        type="email"
                        className={inputClassName}
                        placeholder="cliente@exemplo.com"
                        aria-invalid={Boolean(readFieldError(fieldErrors, "email"))}
                        onChange={() => clearFieldError("email")}
                      />
                      {!readFieldError(fieldErrors, "email") ? (
                        <p className="text-sm leading-6 text-muted-foreground">
                          Informe um e-mail valido para gerar o Pix e receber o comprovante.
                        </p>
                      ) : null}
                      {readFieldError(fieldErrors, "email") ? (
                        <p className="text-sm text-rose-500">
                          {readFieldError(fieldErrors, "email")}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="surface-panel border-border/60">
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Pagamento
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                    Pix em tempo real
                  </h2>
                </div>

                <div className="rounded-3xl border border-brand-blue/20 bg-brand-blue/8 px-5 py-5">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-white">
                      <QrCode className="size-5" />
                    </span>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className="border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow"
                        >
                          Pix selecionado
                        </Badge>
                        <Badge variant="outline">confirmacao automatica</Badge>
                      </div>
                      <p className="text-sm leading-7 text-muted-foreground">
                        Depois de finalizar, voce recebe o QR Code Pix para pagar e acompanhar
                        a confirmacao automaticamente.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="surface-panel border-border/60">
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Atendimento
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                    Entrega ou retirada
                  </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMode("delivery")}
                    disabled={!supportsDelivery}
                    className={`rounded-3xl border px-5 py-4 text-left transition ${
                      fulfillmentMode === "delivery"
                        ? "border-brand-blue/25 bg-brand-blue/10"
                        : "border-border/70 bg-background/55"
                    } ${!supportsDelivery ? "cursor-not-allowed opacity-45" : ""}`}
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <Truck className="size-4" />
                      Entrega
                    </span>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Endereco completo e taxa operacional calculada no fechamento.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentMode("pickup")}
                    disabled={!supportsPickup}
                    className={`rounded-3xl border px-5 py-4 text-left transition ${
                      fulfillmentMode === "pickup"
                        ? "border-brand-yellow/25 bg-brand-yellow/10"
                        : "border-border/70 bg-background/55"
                    } ${!supportsPickup ? "cursor-not-allowed opacity-45" : ""}`}
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <Store className="size-4" />
                      Retirada
                    </span>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Pedido segue sem endereco e pronto para balcao ou retirada rapida.
                    </p>
                  </button>
                </div>

                {fulfillmentMode === "delivery" ? (
                  <div className="grid gap-5">
                    <div className="grid gap-5 sm:grid-cols-[0.8fr_1.2fr]">
                      <div className="space-y-2">
                        <Label htmlFor="postal-code">CEP</Label>
                        <Input
                          id="postal-code"
                          name="postalCode"
                          className={inputClassName}
                          placeholder="01310930"
                          aria-invalid={Boolean(readFieldError(fieldErrors, "postalCode"))}
                          onChange={() => clearFieldError("postalCode")}
                        />
                        {readFieldError(fieldErrors, "postalCode") ? (
                          <p className="text-sm text-rose-500">
                            {readFieldError(fieldErrors, "postalCode")}
                          </p>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="street">Rua</Label>
                        <Input
                          id="street"
                          name="street"
                          className={inputClassName}
                          aria-invalid={Boolean(readFieldError(fieldErrors, "street"))}
                          onChange={() => clearFieldError("street")}
                        />
                        {readFieldError(fieldErrors, "street") ? (
                          <p className="text-sm text-rose-500">
                            {readFieldError(fieldErrors, "street")}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="number">Numero</Label>
                        <Input
                          id="number"
                          name="number"
                          className={inputClassName}
                          aria-invalid={Boolean(readFieldError(fieldErrors, "number"))}
                          onChange={() => clearFieldError("number")}
                        />
                        {readFieldError(fieldErrors, "number") ? (
                          <p className="text-sm text-rose-500">
                            {readFieldError(fieldErrors, "number")}
                          </p>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="complement">Complemento</Label>
                        <Input
                          id="complement"
                          name="complement"
                          className={inputClassName}
                          onChange={() => clearFieldError("complement")}
                        />
                        {readFieldError(fieldErrors, "complement") ? (
                          <p className="text-sm text-rose-500">
                            {readFieldError(fieldErrors, "complement")}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-[1fr_0.9fr_0.45fr]">
                      <div className="space-y-2">
                        <Label htmlFor="neighborhood">Bairro</Label>
                        <Input
                          id="neighborhood"
                          name="neighborhood"
                          className={inputClassName}
                          aria-invalid={Boolean(readFieldError(fieldErrors, "neighborhood"))}
                          onChange={() => clearFieldError("neighborhood")}
                        />
                        {readFieldError(fieldErrors, "neighborhood") ? (
                          <p className="text-sm text-rose-500">
                            {readFieldError(fieldErrors, "neighborhood")}
                          </p>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="city">Cidade</Label>
                        <Input
                          id="city"
                          name="city"
                          className={inputClassName}
                          aria-invalid={Boolean(readFieldError(fieldErrors, "city"))}
                          onChange={() => clearFieldError("city")}
                        />
                        {readFieldError(fieldErrors, "city") ? (
                          <p className="text-sm text-rose-500">
                            {readFieldError(fieldErrors, "city")}
                          </p>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="state">UF</Label>
                        <Input
                          id="state"
                          name="state"
                          maxLength={2}
                          className={inputClassName}
                          aria-invalid={Boolean(readFieldError(fieldErrors, "state"))}
                          onChange={() => clearFieldError("state")}
                        />
                        {readFieldError(fieldErrors, "state") ? (
                          <p className="text-sm text-rose-500">
                            {readFieldError(fieldErrors, "state")}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reference">Referencia</Label>
                      <Input
                        id="reference"
                        name="reference"
                        className={inputClassName}
                        placeholder="Portaria A, casa de esquina, etc."
                        onChange={() => clearFieldError("reference")}
                      />
                      {readFieldError(fieldErrors, "reference") ? (
                        <p className="text-sm text-rose-500">
                          {readFieldError(fieldErrors, "reference")}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card className="surface-panel border-border/60">
            <CardContent className="pt-6">
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Observacoes
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                    Ajustes finais do pedido
                  </h2>
                </div>

                <div className="grid gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="coupon-code">Cupom</Label>
                    <Input
                      id="coupon-code"
                      name="couponCode"
                      className={inputClassName}
                      placeholder="BRILHA10"
                      onChange={() => clearFieldError("couponCode")}
                    />
                    <p className="text-sm leading-6 text-muted-foreground">
                      O cupom e validado no servidor no momento do envio.
                    </p>
                    {readFieldError(fieldErrors, "couponCode") ? (
                      <p className="text-sm text-rose-500">
                        {readFieldError(fieldErrors, "couponCode")}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="order-notes">Observacoes do pedido</Label>
                    <Textarea
                      id="order-notes"
                      name="notes"
                      className="min-h-28 rounded-2xl bg-background/70"
                      placeholder="Ex.: sem canela, ligar na chegada, embalagem reforcada."
                      onChange={() => clearFieldError("notes")}
                    />
                    {readFieldError(fieldErrors, "notes") ? (
                      <p className="text-sm text-rose-500">
                        {readFieldError(fieldErrors, "notes")}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </fieldset>

        <Card className="surface-panel border-border/60">
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Resumo do fechamento
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                  Totais e validacoes
                </h2>
              </div>

              <div className="space-y-3 rounded-3xl border border-border/70 bg-background/60 p-5">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Itens</span>
                  <span>{totalItems}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Entrega estimada</span>
                  <span>
                    {fulfillmentMode === "delivery"
                      ? formatCurrency(deliveryFeeAmount)
                      : "Retirada sem taxa"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Desconto</span>
                  <span>Calculado no envio</span>
                </div>
                <div className="flex items-center justify-between border-t border-border/70 pt-3 font-heading text-xl font-semibold text-foreground">
                  <span>Total estimado</span>
                  <span>{formatCurrency(totalEstimate)}</span>
                </div>
              </div>

              {minimumOrderAmount > 0 ? (
                <div className="rounded-3xl border border-border/70 bg-background/55 p-4">
                  <p className="text-sm leading-7 text-muted-foreground">
                    Pedido minimo atual:{" "}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(minimumOrderAmount)}
                    </span>
                  </p>
                  {belowMinimum ? (
                    <p className="mt-2 text-sm text-brand-orange">
                      Adicione mais itens para atingir o minimo operacional da loja.
                    </p>
                  ) : null}
                </div>
              ) : null}

              {settings?.checkoutNote ? (
                <div className="rounded-3xl border border-brand-yellow/20 bg-brand-yellow/10 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 size-5 text-brand-ink dark:text-brand-yellow" />
                    <p className="text-sm leading-7 text-muted-foreground">
                      {settings.checkoutNote}
                    </p>
                  </div>
                </div>
              ) : null}

              {storeClosed ? (
                <div className="rounded-3xl border border-rose-500/25 bg-rose-500/8 p-4 text-sm leading-7 text-rose-700 dark:text-rose-200">
                  A loja esta fechada agora. Voce pode montar o carrinho, mas o pedido nao sera
                  enviado ate a operacao ser reaberta.
                </div>
              ) : null}

              <div className="grid gap-3 rounded-3xl border border-border/70 bg-background/55 p-4 text-sm text-muted-foreground">
                <div className="inline-flex items-center gap-2">
                  <UserRound className="size-4" />
                  Cliente e telefone obrigatorios
                </div>
                <div className="inline-flex items-center gap-2">
                  <MapPinned className="size-4" />
                  Endereco completo exigido para entrega
                </div>
                <div className="inline-flex items-center gap-2">
                  <TicketPercent className="size-4" />
                  Cupom e recalculo final acontecem no servidor
                </div>
                <div className="inline-flex items-center gap-2">
                  <Mail className="size-4" />
                  O acompanhamento abre com QR Code Pix e atualizacao automatica
                </div>
              </div>

              {resultState.status === "error" && resultState.message ? (
                <div className="rounded-3xl border border-rose-500/25 bg-rose-500/8 px-4 py-4 text-sm leading-7 text-rose-700 dark:text-rose-200">
                  {resultState.message}
                </div>
              ) : null}

              <Button
                type="submit"
                className="w-full"
                disabled={isPending || items.length === 0 || belowMinimum || storeClosed}
              >
                {isPending ? <Loader2 className="animate-spin" /> : null}
                {isPending ? "Criando pedido e gerando Pix..." : "Finalizar pedido e gerar Pix"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
