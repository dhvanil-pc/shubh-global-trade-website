import "server-only";
import type { PostItem } from "@/components/blog/post-items";
import { productPath, servicePath } from "@/config/routes";
import { getCatalog } from "@/lib/catalog";
import type { PostCard } from "@/types/blog";

/** The products and then the services chosen for a post, in that order. One that is hidden now is left out. */
export async function relatedItems(
  post: Pick<PostCard, "relatedProductIds" | "relatedServiceIds">,
): Promise<(PostItem & { slug: string })[]> {
  const { products, services } = await getCatalog();
  const pick = <T extends { id: string }>(ids: string[], from: T[]) =>
    ids.flatMap((id) => from.find((item) => item.id === id) ?? []);
  const toItem = (
    { id, slug, name, shortDescription, images }: (typeof products)[number] | (typeof services)[number],
    pathOf: (slug: string) => string,
  ) => ({ id, slug, name, shortDescription, href: pathOf(slug), image: images[0] });
  return [
    ...pick(post.relatedProductIds, products).map((item) => toItem(item, productPath)),
    ...pick(post.relatedServiceIds, services).map((item) => toItem(item, servicePath)),
  ];
}
