import "server-only";
import type { LinkGroup } from "@/components/admin/faq-form";
import { FOOTER_NAV } from "@/config/navigation";
import { productPath, servicePath } from "@/config/routes";
import { listPublishedPaths } from "@/lib/admin/queries";

/** Every page of the website that visitors can open, for a menu. */
export async function listLinkGroups(): Promise<LinkGroup[]> {
  const [products, services] = await Promise.all([
    listPublishedPaths("products"),
    listPublishedPaths("services"),
  ]);
  return [
    { label: "Pages", links: FOOTER_NAV.map(({ href, label }) => ({ href, name: label })) },
    { label: "Products", links: products.map(({ slug, name }) => ({ href: productPath(slug), name })) },
    { label: "Services", links: services.map(({ slug, name }) => ({ href: servicePath(slug), name })) },
  ].filter((group) => group.links.length > 0);
}
