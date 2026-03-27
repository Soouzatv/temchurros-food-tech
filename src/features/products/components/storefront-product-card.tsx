"use client";

import Link from "next/link";
import { ArrowUpRight, Clock3, Sparkles } from "lucide-react";

import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
import type { StorefrontProduct } from "@/features/products/types";
import {
  formatPrepTimeLabel,
  getStorefrontProductSummary,
  resolveStorefrontAccent,
} from "@/features/products/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

const accentMap = {
  blue: {
    glow: "from-brand-blue/16 via-brand-blue/10 to-transparent",
    chip: "border-brand-blue/25 bg-brand-blue/10 text-brand-blue dark:bg-brand-blue/20 dark:text-white",
  },
  gold: {
    glow: "from-brand-yellow/24 via-brand-gold/14 to-transparent",
    chip: "border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow",
  },
  orange: {
    glow: "from-brand-orange/20 via-brand-orange/10 to-transparent",
    chip: "border-brand-orange/30 bg-brand-orange/12 text-brand-orange dark:bg-brand-orange/20",
  },
} as const;

export function StorefrontProductCard({
  product,
  index = 0,
}: {
  product: StorefrontProduct;
  index?: number;
}) {
  const accent = accentMap[resolveStorefrontAccent(product, index)];

  return (
    <Card className="surface-panel relative h-full overflow-hidden border-border/60">
      <div className={`absolute inset-x-0 top-0 h-40 bg-linear-to-b ${accent.glow}`} />
      <CardContent className="relative flex h-full flex-col gap-5 pt-6">
        <div className="overflow-hidden rounded-[1.6rem] border border-border/70 bg-background/65">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-[16/10] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center bg-muted/40 text-sm text-muted-foreground">
              Sem imagem publicada
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={accent.chip}>
                {product.categoryName}
              </Badge>
              {product.isFeatured ? (
                <Badge variant="outline" className="border-border/70 bg-background/60">
                  <Sparkles />
                  destaque
                </Badge>
              ) : null}
            </div>

            <div className="space-y-1">
              <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                {product.name}
              </h3>
              <p className="text-sm leading-7 text-muted-foreground">
                {getStorefrontProductSummary(product)}
              </p>
            </div>
          </div>

          <span className="font-heading text-2xl font-semibold text-foreground">
            {formatCurrency(product.price)}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-2 text-xs font-medium text-muted-foreground">
            <Clock3 className="size-3.5" />
            {formatPrepTimeLabel(product.prepTimeMinutes)}
          </span>
          <span className="rounded-full border border-border/70 bg-background/60 px-3 py-2 text-xs font-medium text-muted-foreground">
            {product.isFeatured ? "assinatura premium" : "pedido direto"}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <AddToCartButton
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              imageUrl: product.imageUrl,
              price: product.price,
              categoryName: product.categoryName,
              prepTimeMinutes: product.prepTimeMinutes,
            }}
            fullWidth
          />
          <Button variant="outline" className="w-full" asChild>
            <Link href={`/cardapio/${product.slug}`}>
              Ver detalhes
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
