"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/cart-provider";
import type { CartProductSnapshot } from "@/features/products/types";

export function AddToCartButton({
  product,
  quantity = 1,
  fullWidth = false,
  label = "Adicionar",
}: {
  product: CartProductSnapshot;
  quantity?: number;
  fullWidth?: boolean;
  label?: string;
}) {
  const { addItem } = useCart();

  function handleAddToCart() {
    addItem(product, quantity);
    toast.success(`${product.name} entrou no carrinho.`);
  }

  return (
    <Button onClick={handleAddToCart} className={fullWidth ? "w-full" : undefined}>
      <ShoppingBag />
      {label}
    </Button>
  );
}
