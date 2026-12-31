import "server-only";
import type { Choice } from "@/components/admin/choice-list";
import type { PostChoices } from "@/components/admin/post-form";
import { listLinkGroups } from "@/lib/admin/link-groups";
import { postDateText, stateAfter } from "@/lib/admin/post-words";
import { listBlogCategories, listPosts, listProducts, listServices } from "@/lib/admin/queries";

const toChoice = ({ id, name, image, isPublished }: Choice & { isPublished: boolean }): Choice => ({
  id,
  name,
  image,
  note: isPublished ? undefined : "Hidden, so visitors do not see it",
});

/** Everything the form of a post offers to choose from. A post cannot be related to itself. */
export async function listPostChoices(postId?: string): Promise<PostChoices> {
  const [linkGroups, categories, products, services, posts] = await Promise.all([
    listLinkGroups(),
    listBlogCategories(),
    listProducts(),
    listServices(),
    listPosts(),
  ]);
  return {
    linkGroups,
    categories,
    products: products.map(toChoice),
    services: services.map(toChoice),
    posts: posts
      .filter(({ id }) => id !== postId)
      .map((post) => {
        const state = stateAfter(post, post.isPublished);
        const { id, name, image, publishAt } = post;
        return { id, name, image, note: state === "live" ? undefined : postDateText(state, publishAt) };
      }),
  };
}
