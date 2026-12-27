import "server-only";
import { catalogSeed } from "@/content/catalog-seed";
import { categoryFromRow, modelFromRow, productFromRow, serviceFromRow } from "@/lib/catalog/rows";
import { convertRows, createCachedReader, type ContentSource } from "@/lib/supabase/cached-reader";
import type { Catalog, Product, Service } from "@/types/catalog";

/** Categories, products and services that visitors may see. */
export const getCatalog = createCachedReader<Catalog>({
  name: "published-catalog",
  async read(client) {
    const [categories, products, services, models] = await Promise.all([
      client.from("categories").select("*").order("sort_order").order("name"),
      client.from("products").select("*").eq("is_published", true).order("sort_order").order("name"),
      client.from("services").select("*").eq("is_published", true).order("sort_order").order("name"),
      client.from("product_models").select("*").eq("is_published", true).order("sort_order").order("name"),
    ]);
    const error = categories.error ?? products.error ?? services.error ?? models.error;
    if (error) throw new Error(error.message);
    return {
      categories: convertRows(categories.data, categoryFromRow),
      products: convertRows(products.data, productFromRow),
      services: convertRows(services.data, serviceFromRow),
      models: convertRows(models.data, modelFromRow),
    };
  },
  saved: () => ({
    models: [],
    categories: catalogSeed.categories,
    products: catalogSeed.products.filter((product) => product.isPublished),
    services: catalogSeed.services.filter((service) => service.isPublished),
  }),
});

/** Thrown when an item is missing from the saved copy during an outage: it may exist in the database. */
class CatalogUnavailableError extends Error {
  constructor() {
    super("The catalogue is temporarily unavailable.");
    this.name = "CatalogUnavailableError";
  }
}

function findOrExplain<T extends { slug: string }>(
  items: T[],
  slug: string,
  source: ContentSource,
): T | null {
  const item = items.find((entry) => entry.slug === slug);
  if (item) return item;
  if (source === "fallback-unavailable") throw new CatalogUnavailableError();
  return null;
}

/** Returns null for an unknown or unpublished product. */
export async function getProduct(slug: string): Promise<Product | null> {
  const { products, source } = await getCatalog();
  return findOrExplain(products, slug, source);
}

/** Returns null for an unknown or unpublished service. */
export async function getService(slug: string): Promise<Service | null> {
  const { services, source } = await getCatalog();
  return findOrExplain(services, slug, source);
}
