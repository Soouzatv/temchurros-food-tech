"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { CartProductSnapshot } from "@/features/products/types";

const STORAGE_PREFIX = "temchurros:cart";

export interface CartItem extends CartProductSnapshot {
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  hydrated: boolean;
  addItem: (product: CartProductSnapshot, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  incrementItem: (productId: string) => void;
  decrementItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function getStorageKey(storeSlug: string) {
  return `${STORAGE_PREFIX}:${storeSlug}`;
}

function sanitizeItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") {
      return [];
    }

    const candidate = entry as Partial<CartItem>;

    if (
      typeof candidate.id !== "string" ||
      typeof candidate.slug !== "string" ||
      typeof candidate.name !== "string" ||
      typeof candidate.price !== "number" ||
      typeof candidate.categoryName !== "string"
    ) {
      return [];
    }

    return [
      {
        id: candidate.id,
        slug: candidate.slug,
        name: candidate.name,
        imageUrl: typeof candidate.imageUrl === "string" ? candidate.imageUrl : null,
        price: candidate.price,
        categoryName: candidate.categoryName,
        prepTimeMinutes:
          typeof candidate.prepTimeMinutes === "number"
            ? candidate.prepTimeMinutes
            : null,
        quantity:
          typeof candidate.quantity === "number" && candidate.quantity > 0
            ? Math.floor(candidate.quantity)
            : 1,
      },
    ];
  });
}

export function CartProvider({
  children,
  storeSlug,
}: {
  children: ReactNode;
  storeSlug: string;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedValue = window.localStorage.getItem(getStorageKey(storeSlug));

      if (storedValue) {
        setItems(sanitizeItems(JSON.parse(storedValue)));
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setHydrated(true);
    }
  }, [storeSlug]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(getStorageKey(storeSlug), JSON.stringify(items));
  }, [hydrated, items, storeSlug]);

  function addItem(product: CartProductSnapshot, quantity = 1) {
    const nextQuantity = Math.max(1, Math.floor(quantity));

    setItems((current) => {
      const existingItem = current.find((item) => item.id === product.id);

      if (!existingItem) {
        return [...current, { ...product, quantity: nextQuantity }];
      }

      return current.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + nextQuantity }
          : item,
      );
    });
  }

  function removeItem(productId: string) {
    setItems((current) => current.filter((item) => item.id !== productId));
  }

  function setQuantity(productId: string, quantity: number) {
    const nextQuantity = Math.floor(quantity);

    if (nextQuantity <= 0) {
      removeItem(productId);
      return;
    }

    setItems((current) =>
      current.map((item) =>
        item.id === productId ? { ...item, quantity: nextQuantity } : item,
      ),
    );
  }

  function incrementItem(productId: string) {
    const item = items.find((entry) => entry.id === productId);

    if (!item) {
      return;
    }

    setQuantity(productId, item.quantity + 1);
  }

  function decrementItem(productId: string) {
    const item = items.find((entry) => entry.id === productId);

    if (!item) {
      return;
    }

    setQuantity(productId, item.quantity - 1);
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        hydrated,
        addItem,
        removeItem,
        setQuantity,
        incrementItem,
        decrementItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart precisa ser usado dentro de CartProvider.");
  }

  return context;
}
