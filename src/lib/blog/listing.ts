import type { BlogCategory, PostCard } from "@/types/blog";
import { SEARCH_LENGTH } from "@/lib/blog/search-words";

/** From this many posts on, the list has a search, the categories and pages. */
export const TOOLS_FROM = 10;
/** Cards on one page, under the large one of the first page. */
export const PAGE_SIZE = 9;

export interface ListQuery {
  q: string;
  /** The address of a category. Empty: all. */
  category: string;
  page: number;
}

type Param = string | string[] | undefined;

/** What the address asks for. Null when the page is not a real number. */
export function readListQuery(params: Record<string, Param>): ListQuery | null {
  const one = (value: Param) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  const page = one(params.page);
  if (page && !/^[1-9]\d{0,3}$/.test(page)) return null;
  return {
    q: one(params.q).slice(0, SEARCH_LENGTH),
    category: one(params.category).slice(0, 80),
    page: Number(page || 1),
  };
}

/** "/blog?category=ro-plants&page=2". The first page and empty choices are left out, so each view has one address. */
export function listHref(base: string, { q, category, page }: Partial<ListQuery>): string {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (category) query.set("category", category);
  if (page && page > 1) query.set("page", String(page));
  return query.size > 0 ? `${base}?${query}` : base;
}

export interface Listing<Post> {
  /** Stands large above the cards. */
  lead: Post | null;
  cards: Post[];
  columns: 2 | 3;
  hasTools: boolean;
  /** Something was searched or chosen, so not all posts are here. */
  isNarrowed: boolean;
  /** Only the categories in which there is something to read. */
  categories: BlogCategory[];
  /** Posts that fit the search and the category. */
  found: number;
  page: number;
  pages: number;
}

interface ArrangeInput<Post> {
  /** The newest first. */
  posts: Post[];
  categories: BlogCategory[];
  query: ListQuery;
  /** The ids that fit the search. */
  matches: Set<string> | null;
}

/**
 * How the list looks, by the number of posts: one large card, two or three beside each other, and from four on one
 * large card with the others below. Every post stands there once. Null for a page that does not exist.
 */
export function arrangePosts<Post extends PostCard>(input: ArrangeInput<Post>): Listing<Post> | null {
  const { posts, categories, query, matches } = input;
  const chosen = categories.find(({ slug }) => slug === query.category);
  const isNarrowed = Boolean(query.q || query.category);
  const fitting = posts.filter(
    (post) =>
      (!query.q || matches?.has(post.id)) && (!query.category || (chosen && post.categoryId === chosen.id)),
  );
  const isLarge = fitting.length === 1 || (!isNarrowed && fitting.length >= 4);
  const lead = isLarge ? (fitting.find(({ isFeatured }) => isFeatured) ?? fitting[0]) : null;
  const rest = fitting.filter((post) => post !== lead);
  const pages = Math.max(1, Math.ceil(rest.length / PAGE_SIZE));
  if (query.page > pages) return null;
  const cards = rest.slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE);
  return {
    lead: query.page === 1 ? lead : null,
    cards,
    columns: cards.length === 2 || cards.length === 4 ? 2 : 3,
    hasTools: isNarrowed || posts.length >= TOOLS_FROM,
    isNarrowed,
    categories: categories.filter(({ id }) => posts.some(({ categoryId }) => categoryId === id)),
    found: fitting.length,
    page: query.page,
    pages,
  };
}

/** Up to three posts to read next: those chosen by hand, then the same category, then the same products or services. */
export function relatedPosts<Post extends PostCard>(
  post: PostCard & { relatedPostIds: string[] },
  posts: Post[],
): Post[] {
  const others = posts.filter(({ id }) => id !== post.id);
  const topics = new Set([...post.relatedProductIds, ...post.relatedServiceIds]);
  const byHand = post.relatedPostIds.flatMap((id) => others.find((other) => other.id === id) ?? []);
  const sameCategory = others.filter(({ categoryId }) => categoryId && categoryId === post.categoryId);
  const sameTopic = others.filter(({ relatedProductIds, relatedServiceIds }) =>
    [...relatedProductIds, ...relatedServiceIds].some((id) => topics.has(id)),
  );
  return [...new Set([...byHand, ...sameCategory, ...sameTopic])].slice(0, 3);
}

/**
 * Up to three live posts about one product or service, newest first, for its page. A service also counts the posts
 * about its own products, because they answer the questions of the same customers.
 */
export function guidesFor<Post extends PostCard>(posts: Post[], itemIds: string[], limit = 3): Post[] {
  const ids = new Set(itemIds);
  return posts
    .filter(({ relatedProductIds, relatedServiceIds }) =>
      [...relatedProductIds, ...relatedServiceIds].some((id) => ids.has(id)),
    )
    .slice(0, limit);
}

/** 1 2 3, or 1 ... 4 5 6 ... 12 when there are many. Null stands for the pages left out. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  const near = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (number) => pages <= 6 || number === 1 || number === pages || Math.abs(number - page) <= 1,
  );
  return near.flatMap((number, index) =>
    index > 0 && number - near[index - 1] > 1 ? [null, number] : [number],
  );
}
