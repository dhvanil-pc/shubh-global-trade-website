import "server-only";
import { getSupabaseSettings } from "@/config/server-settings";
import { blogCategoryFromRow, CARD_COLUMNS, cardFromRow, movedFromRow, postFromRow } from "@/lib/blog/rows";
import { searchWords } from "@/lib/blog/search-words";
import { convertRows, createCachedReader, createVisitorClient } from "@/lib/supabase/cached-reader";
import type { BlogCategory, BlogPost, PostCard } from "@/types/blog";

type Live<Post> = Post & { publishAt: string };
/** A post that is live, so it has a date. */
export type LiveCard = Live<PostCard>;
export type LivePost = Live<BlogPost>;

interface Blog {
  posts: LiveCard[];
  /** All of them, also those without a post, in the order of the panel. */
  categories: BlogCategory[];
  /** The addresses that live posts had before. */
  moved: { oldSlug: string; postId: string }[];
}

/** A scheduled post is on the website at most this long after its time. */
const FRESH_SECONDS = 60;
const UNAVAILABLE = "The blog is temporarily unavailable.";

/**
 * What visitors can read, the newest first, without the texts. Nobody saves anything at the moment a scheduled post
 * goes live, so this copy is kept for a minute only and never shown when it is older.
 *
 * There is no saved copy: the posts are in the database only. Without it the blog says that it cannot be shown.
 */
export const getBlog = createCachedReader<Blog>({
  name: "blog-list",
  freshSeconds: FRESH_SECONDS,
  async read(client) {
    const [posts, categories, moved] = await Promise.all([
      // The database gives visitors nothing else, see the rule of "blog_posts". This only says it again.
      client
        .from("blog_posts")
        .select(CARD_COLUMNS)
        .eq("is_published", true)
        .lte("publish_at", new Date().toISOString())
        .order("publish_at", { ascending: false }),
      client.from("blog_categories").select("id, slug, name, description, sort_order").order("sort_order"),
      client.from("blog_redirects").select("old_slug, post_id"),
    ]);
    const error = posts.error ?? categories.error ?? moved.error;
    if (error) throw new Error(error.message);
    return {
      posts: convertRows(posts.data, (row) => cardFromRow(row) as LiveCard),
      categories: convertRows(categories.data, blogCategoryFromRow),
      moved: convertRows(moved.data, movedFromRow),
    };
  },
  saved: () => ({ posts: [], categories: [], moved: [] }),
});

/** One reader for each post, so opening one never reads the texts of the others. Only for posts that are live. */
const createPostReader = (id: string) =>
  createCachedReader<{ post: LivePost | null }>({
    name: `blog-post-${id}`,
    freshSeconds: FRESH_SECONDS,
    async read(client) {
      const { data, error } = await client.from("blog_posts").select("*").eq("id", id).maybeSingle();
      if (error) throw new Error(error.message);
      return { post: data && (postFromRow(data) as LivePost) };
    },
    saved: () => ({ post: null }),
  });
const readers = new Map<string, ReturnType<typeof createPostReader>>();

function readPostOnce(id: string) {
  const reader = readers.get(id) ?? createPostReader(id);
  readers.set(id, reader);
  return reader();
}

/** Null for an unknown post, and for one that is not live. */
export async function getPost(slug: string): Promise<LivePost | null> {
  const { posts, source } = await getBlog();
  const card = posts.find((entry) => entry.slug === slug);
  if (card) {
    const { post, source: from } = await readPostOnce(card.id);
    if (post || from === "database") return post;
  } else if (source !== "fallback-unavailable") return null;
  // Not "page not found": Google would take the page out while only the database is away.
  throw new Error(UNAVAILABLE);
}

/** Where a post went that had this address before. Null when no live post had it. */
export async function movedTo(slug: string): Promise<string | null> {
  const { posts, moved } = await getBlog();
  const entry = moved.find(({ oldSlug }) => oldSlug === slug);
  return posts.find(({ id }) => id === entry?.postId)?.slug ?? null;
}

/**
 * The ids of the posts with all of these words in the title, the summary or the text. The database looks, so the
 * website never loads all texts. When it does not answer, titles and summaries are searched here.
 */
export async function searchPosts(query: string): Promise<Set<string>> {
  const { posts } = await getBlog();
  const words = searchWords(query);
  const connection = getSupabaseSettings();
  if (words.length === 0) return new Set();
  if (connection) {
    let request = createVisitorClient(connection)
      .from("blog_posts")
      .select("id")
      .eq("is_published", true)
      .lte("publish_at", new Date().toISOString());
    for (const word of words)
      request = request.or(
        ["name", "short_description", "body"].map((column) => `${column}.ilike.*${word}*`).join(","),
      );
    const { data, error } = await request;
    if (!error) return new Set(data.map(({ id }) => id as string));
    console.error(`[content] The blog could not be searched. ${error.message}`);
  }
  const found = posts.filter(({ name, shortDescription }) => {
    const text = `${name} ${shortDescription}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return new Set(found.map(({ id }) => id));
}
