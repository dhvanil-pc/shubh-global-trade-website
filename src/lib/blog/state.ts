import type { BlogPost, PostState } from "@/types/blog";

/** What a post is at this moment. The database draws the same line for visitors, see "blog_posts" in 1_schema.sql. */
export function postState(post: Pick<BlogPost, "isPublished" | "publishAt">, now = Date.now()): PostState {
  if (!post.isPublished) return "draft";
  return post.publishAt && new Date(post.publishAt).getTime() > now ? "scheduled" : "live";
}

export const STATE_WORDS: Record<PostState, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  live: "Live",
};
