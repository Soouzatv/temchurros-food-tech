export type ProductAccent = "blue" | "gold" | "orange";

export interface StorefrontStore {
  id: string;
  slug: string;
  name: string;
  contactEmail: string | null;
  contactPhone: string | null;
  currencyCode: string;
}

export interface StorefrontSettings {
  minimumOrderAmount: number;
  baseDeliveryFee: number;
  estimatedPrepTimeMinutes: number;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  whatsappNumber: string | null;
  businessHours: string | null;
  institutionalMessage: string | null;
  isOpen: boolean;
  checkoutNote: string | null;
}

export interface StorefrontProduct {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  imageUrl: string | null;
  price: number;
  prepTimeMinutes: number | null;
  sortOrder: number;
  isFeatured: boolean;
  categoryId: string | null;
  categoryName: string;
  categorySlug: string;
}

export interface StorefrontCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  products: StorefrontProduct[];
}

export interface StorefrontCatalog {
  store: StorefrontStore;
  settings: StorefrontSettings | null;
  categories: StorefrontCategory[];
  featuredProducts: StorefrontProduct[];
}

export interface CartProductSnapshot {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  price: number;
  categoryName: string;
  prepTimeMinutes: number | null;
}
