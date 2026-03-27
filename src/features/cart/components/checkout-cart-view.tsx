"use client";

import Link from "next/link";
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/features/cart/cart-provider";
import { formatCurrency } from "@/lib/utils";
import type { StorefrontProduct, StorefrontSettings } from "@/features/products/types";

export function CheckoutCartView({
  storeName,
  settings,
  featuredProducts,
}: {
  storeName: string;
  settings: StorefrontSettings | null;
  featuredProducts: StorefrontProduct[];
}) {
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

  const minimumOrderAmount = settings?.minimumOrderAmount ?? 0;
  const belowMinimum = subtotal > 0 && subtotal < minimumOrderAmount;

  if (!hydrated) {
    return (
      <Card className="surface-panel border-border/60">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Carrinho
            </p>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
              Carregando itens salvos localmente
            </h2>
            <p className="text-sm leading-7 text-muted-foreground">
              Estamos restaurando o carrinho da sua sessao para continuar o checkout.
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
            title="Seu carrinho ainda está vazio."
            description="Adicione produtos reais do cardápio para montar o primeiro fluxo de checkout da TemChurros."
            actionLabel="Explorar cardápio"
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
                    Checkout preparado para o próximo passo
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    A base do carrinho já calcula subtotal, persiste localmente e está
                    pronta para virar pedido real com cliente, endereço e pagamento.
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
                  Sugestões da casa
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
    <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-4">
        <Card className="surface-panel-subtle border-border/60">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Itens no carrinho
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                  {totalItems} item(ns) em {storeName}
                </h2>
              </div>
              <Button variant="outline" onClick={clearCart}>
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
                        <Badge variant="outline" className="border-brand-blue/20 bg-brand-blue/10 text-brand-blue dark:text-white">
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

      <Card className="surface-panel border-border/60">
        <CardContent className="pt-6">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Resumo do pedido
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                Subtotal vivo do carrinho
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
              <div className="flex items-center justify-between border-t border-border/70 pt-3 font-heading text-xl font-semibold text-foreground">
                <span>Total parcial</span>
                <span>{formatCurrency(subtotal)}</span>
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

            <Button className="w-full" disabled>
              Checkout real entra na proxima etapa
            </Button>

            <p className="text-sm leading-7 text-muted-foreground">
              O carrinho ja esta persistido localmente e pronto para receber cliente,
              endereco, cupom, taxa de entrega e criacao do pedido no banco.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
