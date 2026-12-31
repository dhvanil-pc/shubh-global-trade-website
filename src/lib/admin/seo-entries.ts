import { absoluteUrl, postPath, productPath, servicePath } from "@/config/routes";
import type { ItemSeo } from "@/lib/admin/queries";
import type { PageSeo, SizedImage } from "@/types/site";

/** The kinds of item that have a page and words in Google of their own. */
export type SeoItemPart = "products" | "services" | "posts";
export type SeoPart = "pages" | SeoItemPart;

const PATHS = { products: productPath, services: servicePath, posts: postPath };

/** The lengths that Google usually shows whole. Advice only. */
export const BEST_TITLE = [50, 60] as const;
export const BEST_TEXT = [120, 160] as const;

/** A fixed page, a product, a service or a blog post: what Google gets for it now. */
export interface SeoEntry {
  /** The path of a page, or the ID of an item. */
  key: string;
  part: SeoPart;
  name: string;
  address: string;
  /** What the owner wrote. Empty for an item that still uses its name and subtitle. */
  ownTitle: string;
  ownText: string;
  /** What Google gets while a box is empty. A fixed page always has words of its own. */
  autoTitle: string;
  autoText: string;
  image: Pick<SizedImage, "src" | "alt"> | null;
  isPublished: boolean;
}

export const titleOf = (entry: SeoEntry) => entry.ownTitle || entry.autoTitle;
export const textOf = (entry: SeoEntry) => entry.ownText || entry.autoText;

export const pageEntry = (page: PageSeo & { name: string }): SeoEntry => ({
  key: page.path,
  part: "pages",
  name: page.name,
  address: absoluteUrl(page.path),
  ownTitle: page.title,
  ownText: page.description,
  autoTitle: "",
  autoText: "",
  image: page.shareImage ?? null,
  isPublished: true,
});

export const itemEntry = (part: SeoItemPart, item: ItemSeo, companyName: string): SeoEntry => ({
  key: item.id,
  part,
  name: item.name,
  address: absoluteUrl(PATHS[part](item.slug)),
  ownTitle: item.title ?? "",
  ownText: item.description ?? "",
  autoTitle: `${item.name} | ${companyName}`,
  autoText: item.subtitle,
  image: item.image,
  isPublished: item.isPublished,
});

export interface SeoRemark {
  text: string;
  /** Something is wrong. The others only tell how it is. */
  isProblem: boolean;
}

const same = (one: string, other: string) => one.trim().toLowerCase() === other.trim().toLowerCase();

/** What the owner should know about the words of an entry, compared with all the others. */
export function remarksOn(entry: SeoEntry, all: SeoEntry[]): SeoRemark[] {
  const [title, text] = [titleOf(entry), textOf(entry)];
  const others = all.filter((other) => other.key !== entry.key);
  const remarks: SeoRemark[] = [];
  const problem = (words: string) => remarks.push({ text: words, isProblem: true });

  const twinTitle = title && others.find((other) => same(titleOf(other), title));
  const twinText = text && others.find((other) => same(textOf(other), text));
  if (!title) problem("No title");
  if (!text) problem("No text");
  if (twinTitle) problem(`Same title as ${twinTitle.name}`);
  if (twinText) problem(`Same text as ${twinText.name}`);
  if (title.length > BEST_TITLE[1] + 10) problem("Long title");
  if (text.length > BEST_TEXT[1] + 10) problem("Long text");

  if (entry.part !== "pages") {
    if (!entry.ownTitle && !entry.ownText) remarks.push({ text: "Uses name and subtitle", isProblem: false });
    else if (!entry.ownTitle) remarks.push({ text: "Title uses the name", isProblem: false });
    else if (!entry.ownText) remarks.push({ text: "Text uses the subtitle", isProblem: false });
  }
  if (!entry.isPublished)
    remarks.push({ text: entry.part === "posts" ? "Not live yet" : "Hidden", isProblem: false });
  return remarks;
}
