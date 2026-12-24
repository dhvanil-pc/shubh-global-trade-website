import type { MetadataRoute } from "next";
import { absoluteUrl, productPath, ROUTES, servicePath } from "@/config/routes";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

/** Published pages only. Drafts and the admin panel never appear here. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, services } = await getCatalog();
  const paths = [
    ROUTES.home,
    ROUTES.products,
    ...products.map((product) => productPath(product.slug)),
    ROUTES.services,
    ...services.map((service) => servicePath(service.slug)),
    ROUTES.projects,
    ROUTES.about,
    ROUTES.contact,
    ROUTES.quote,
    ROUTES.privacy,
  ];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
