import { catalogSeed } from "@/content/catalog-seed";
import type { Catalog } from "@/types/catalog";

/** The saved copy of the catalogue, with drafts removed. */
export function getSavedCatalog(): Catalog {
  return {
    categories: catalogSeed.categories,
    products: catalogSeed.products.filter((product) => product.isPublished),
    services: catalogSeed.services.filter((service) => service.isPublished),
  };
}
