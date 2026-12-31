import "server-only";
import { postFromRow } from "@/lib/blog/rows";
import { convertRows, createCachedReader } from "@/lib/supabase/cached-reader";
import type { BlogPost } from "@/types/blog";

/** A post that is live, so it has a date. */
export type LivePost = BlogPost & { publishAt: string };

/** A scheduled post is on the website at most this long after its time. */
const FRESH_SECONDS = 60;

/**
 * The posts visitors can read, the newest first. Nobody saves anything at the moment a scheduled post goes live, so
 * this copy is kept for a minute only and never shown when it is older.
 *
 * There is no saved copy: the posts are in the database only. Without it the blog says that it cannot be shown.
 */
export const getBlog = createCachedReader<{ posts: LivePost[] }>({
  name: "blog",
  freshSeconds: FRESH_SECONDS,
  async read(client) {
    // The database gives visitors nothing else, see the rule of "blog_posts". This only says it again.
    const { data, error } = await client
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .lte("publish_at", new Date().toISOString())
      .order("publish_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { posts: convertRows(data, (row) => postFromRow(row) as LivePost) };
  },
  saved: () => ({ posts: [] }),
});

/** Null for an unknown post, and for one that is not live. */
export async function getPost(slug: string): Promise<LivePost | null> {
  const { posts, source } = await getBlog();
  const post = posts.find((entry) => entry.slug === slug);
  // Not "page not found": Google would take the page out while only the database is away.
  if (!post && source === "fallback-unavailable") throw new Error("The blog is temporarily unavailable.");
  return post ?? null;
}
