import "server-only";

import { getAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";
import {
  listActiveCategoriesByStore,
  type CategoryRow,
} from "@/services/category-service";
import {
  getActiveProductBySlug,
  listActiveProductsByStore,
  type ProductRow,
} from "@/services/product-service";
import type {
  StorefrontCatalog,
  StorefrontCategory,
  StorefrontProduct,
  StorefrontSettings,
  StorefrontStore,
} from "@/features/products/types";

type StoreRow = Database["public"]["Tables"]["stores"]["Row"];
type StoreSettingsRow = Database["public"]["Tables"]["store_settings"]["Row"];

async function getActiveStoreBySlug(storeSlug: string): Promise<StoreRow | null> {
  const supabase = getAdminClient();
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", storeSlug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar a loja publica.");
  }

  return data;
}

async function getStoreSettings(storeId: string): Promise<StoreSettingsRow | null> {
  const supabase = getAdminClient();
  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    throw new Error("Nao foi possivel carregar as configuracoes da loja.");
  }

  return data;
}

function mapStore(store: StoreRow): StorefrontStore {
  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    contactEmail: store.contact_email,
    contactPhone: store.contact_phone,
    currencyCode: store.currency_code,
  };
}

function mapSettings(settings: StoreSettingsRow | null): StorefrontSettings | null {
  if (!settings) {
    return null;
  }

  return {
    minimumOrderAmount: settings.minimum_order_amount,
    baseDeliveryFee: settings.base_delivery_fee,
    estimatedPrepTimeMinutes: settings.estimated_prep_time_minutes,
    supportsPickup: settings.supports_pickup,
    supportsDelivery: settings.supports_delivery,
    checkoutNote: settings.checkout_note,
    whatsappNumber: settings.whatsapp_number,
    businessHours: settings.business_hours,
    institutionalMessage: settings.institutional_message,
    isOpen: settings.is_open,
  };
}

function mapProduct(
  product: ProductRow,
  category: Pick<CategoryRow, "id" | "name" | "slug">,
): StorefrontProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    shortDescription: product.short_description,
    description: product.description,
    imageUrl: product.image_url,
    price: product.base_price,
    prepTimeMinutes: product.prep_time_minutes,
    sortOrder: product.display_order,
    isFeatured: product.is_featured,
    categoryId: product.category_id,
    categoryName: category.name,
    categorySlug: category.slug,
  };
}

function buildCatalog(
  store: StoreRow,
  settings: StoreSettingsRow | null,
  categories: CategoryRow[],
  products: ProductRow[],
): StorefrontCatalog {
  const categoriesById = new Map(categories.map((category) => [category.id, category]));

  const mappedProducts = products
    .map((product) => {
      const category = product.category_id
        ? categoriesById.get(product.category_id)
        : undefined;

      if (!category) {
        return null;
      }

      return mapProduct(product, category);
    })
    .filter((product): product is StorefrontProduct => Boolean(product));

  const categoriesWithProducts: StorefrontCategory[] = categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description,
    sortOrder: category.display_order,
    products: mappedProducts.filter((product) => product.categoryId === category.id),
  }));

  return {
    store: mapStore(store),
    settings: mapSettings(settings),
    categories: categoriesWithProducts,
    featuredProducts: mappedProducts.filter((product) => product.isFeatured),
  };
}

export async function getStorefrontCatalogBySlug(
  storeSlug: string,
): Promise<StorefrontCatalog | null> {
  const store = await getActiveStoreBySlug(storeSlug);

  if (!store) {
    return null;
  }

  const supabase = getAdminClient();
  const [settings, categories, products] = await Promise.all([
    getStoreSettings(store.id),
    listActiveCategoriesByStore(supabase, store.id),
    listActiveProductsByStore(supabase, store.id),
  ]);

  return buildCatalog(store, settings, categories, products);
}

export async function getStorefrontProductBySlug(
  storeSlug: string,
  productSlug: string,
): Promise<{
  store: StorefrontStore;
  settings: StorefrontSettings | null;
  product: StorefrontProduct;
  relatedProducts: StorefrontProduct[];
} | null> {
  const store = await getActiveStoreBySlug(storeSlug);

  if (!store) {
    return null;
  }

  const supabase = getAdminClient();
  const [settings, categories, activeProducts, selectedProduct] = await Promise.all([
    getStoreSettings(store.id),
    listActiveCategoriesByStore(supabase, store.id),
    listActiveProductsByStore(supabase, store.id),
    getActiveProductBySlug(supabase, store.id, productSlug),
  ]);

  if (!selectedProduct) {
    return null;
  }

  const catalog = buildCatalog(store, settings, categories, activeProducts);
  const product = catalog.categories
    .flatMap((category) => category.products)
    .find((entry) => entry.id === selectedProduct.id);

  if (!product) {
    return null;
  }

  const relatedProducts = catalog.categories
    .flatMap((category) => category.products)
    .filter((entry) => entry.id !== product.id)
    .filter((entry) => entry.categoryId === product.categoryId || entry.isFeatured)
    .slice(0, 3);

  return {
    store: catalog.store,
    settings: catalog.settings,
    product,
    relatedProducts,
  };
}
