import "server-only";
import { postPath, productPath, ROUTES, servicePath } from "@/config/routes";
import { getCatalog } from "@/lib/catalog";

/**
 * Tells whether a page of the website can be opened. A product, a service or a post can be hidden, deleted, not live
 * yet or have a new address, and then a link to it is left out. `posts` are the live ones, for a text that can link
 * to them.
 */
export async function openPages(posts: { slug: string }[] = []): Promise<(href: string) => boolean> {
  const { products, services } = await getCatalog();
  const pages = new Set([
    ...products.map(({ slug }) => productPath(slug)),
    ...services.map(({ slug }) => servicePath(slug)),
    ...posts.map(({ slug }) => postPath(slug)),
  ]);
  const lists = [ROUTES.products, ROUTES.services, ROUTES.blog].map((list) => `${list}/`);
  return (href) => {
    const path = href.replace(/[?#].*$/, "");
    return pages.has(path) || !lists.some((list) => path.startsWith(list));
  };
}
