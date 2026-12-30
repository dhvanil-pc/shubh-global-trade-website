import type { MetadataRoute } from "next";
import { absoluteUrl, productPath, ROUTES, servicePath } from "@/config/routes";
import { SITE_URL } from "@/config/site";
import { getCatalog } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site";

export const dynamic = "force-dynamic";

type Saved = { updatedAt?: string };

/** The day the newest of these was saved. Unknown while the saved copy is in use. */
const newest = (...items: Saved[]) =>
  items
    .flatMap((item) => item.updatedAt ?? [])
    .sort()
    .at(-1);

/** Each picture once. In XML an "&" must be written out, and Next.js does this for no picture address. */
const pictures = (images: { src: string }[]) => [
  ...new Set(images.map((image) => new URL(image.src, SITE_URL).href.replaceAll("&", "&amp;"))),
];

/**
 * Published pages only, straight from the admin panel: a new product or service is here as soon as it is
 * saved. Drafts and the admin panel never appear. A page gets a date only where the database knows one.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ products, services, models }, { projects, faqs }] = await Promise.all([
    getCatalog(),
    getSiteContent(),
  ]);
  const page = (path: string, saved: Saved[] = [], images: { src: string }[] = []) => {
    const lastModified = newest(...saved);
    return {
      url: absoluteUrl(path),
      ...(lastModified && { lastModified }),
      ...(images.length > 0 && { images: pictures(images) }),
    };
  };
  return [
    page(ROUTES.home, [...products, ...services, ...projects, ...faqs]),
    page(ROUTES.products, products),
    ...products.map((product) => {
      const own = models.filter((model) => model.productId === product.id);
      const photos = [product, ...own].flatMap((item) => item.images);
      return page(productPath(product.slug), [product, ...own], photos);
    }),
    page(ROUTES.services, services),
    ...services.map((service) => page(servicePath(service.slug), [service], service.images)),
    page(
      ROUTES.projects,
      projects,
      projects.map((project) => project.image),
    ),
    page(ROUTES.about),
    page(ROUTES.ahmedabad),
    page(ROUTES.gandhinagar),
    page(ROUTES.contact),
    page(ROUTES.faqs, faqs),
    page(ROUTES.quote),
    page(ROUTES.privacy),
  ];
}
