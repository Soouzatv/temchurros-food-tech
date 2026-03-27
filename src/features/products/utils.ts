import type { ProductAccent, StorefrontProduct } from "@/features/products/types";

export function formatPrepTimeLabel(minutes: number | null) {
  if (!minutes) {
    return "preparo sob demanda";
  }

  return `${minutes} min`;
}

export function resolveStorefrontAccent(
  product: StorefrontProduct,
  index: number,
): ProductAccent {
  if (product.isFeatured) {
    return "gold";
  }

  const accents: ProductAccent[] = ["blue", "orange", "gold"];

  return accents[index % accents.length];
}

export function getStorefrontProductSummary(product: StorefrontProduct) {
  return product.shortDescription ?? product.description ?? "Receita autoral da TemChurros.";
}

