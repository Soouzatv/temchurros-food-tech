"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/cart-provider";
import { cn } from "@/lib/utils";

export function CartLink({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { totalItems, hydrated } = useCart();

  if (compact) {
    return (
      <Button
        variant="outline"
        size="icon-sm"
        className={cn("relative rounded-full", className)}
        asChild
      >
        <Link href="/checkout" aria-label="Abrir carrinho">
          <ShoppingBag />
          {hydrated && totalItems > 0 ? (
            <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-brand-yellow text-[0.68rem] font-semibold text-brand-ink">
              {totalItems}
            </span>
          ) : null}
        </Link>
      </Button>
    );
  }

  return (
    <Button variant="outline" asChild className={cn("rounded-full", className)}>
      <Link href="/checkout">
        <ShoppingBag />
        Carrinho
        <Badge
          variant="outline"
          className="ml-1 border-border/70 bg-background/65 text-[0.68rem]"
        >
          {hydrated ? totalItems : 0}
        </Badge>
      </Link>
    </Button>
  );
}
