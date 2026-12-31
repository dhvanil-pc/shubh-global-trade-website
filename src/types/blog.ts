import type { SizedImage } from "@/types/site";

/** Draft: only the owner sees it. Scheduled: it goes live by itself on its date. Live: visitors can read it. */
export type PostState = "draft" | "scheduled" | "live";

/** A group of posts, for the buttons above the list. Apart from the categories of the products. */
export interface BlogCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

/** What a list, a card or a link needs to know about a post. Everything but its text. */
export interface PostCard {
  id: string;
  slug: string;
  /** The title. */
  name: string;
  /** The summary: on the cards, under the title, and in Google until other words are written. */
  shortDescription: string;
  /** Only a draft can be without one. */
  image: SizedImage | null;
  categoryId: string | null;
  /** Chosen by the owner to stand large at the top of the list. At most one post. */
  isFeatured: boolean;
  /** Counted by the database, for the reading time. */
  wordCount: number;
  /** Products, services and posts chosen by hand, in the order they are shown. */
  relatedProductIds: string[];
  relatedServiceIds: string[];
  /** The address of the original, when the same article stands on another website or page first. */
  canonicalUrl: string | null;
  isPublished: boolean;
  /** From when visitors can read it. Empty on a draft that never had a date. */
  publishAt: string | null;
  updatedAt?: string;
}

export interface BlogPost extends PostCard {
  /** The text, with the few marks that src/lib/blog/text.ts knows. */
  body: string;
  /** Empty: the company stands as the writer. */
  author: string | null;
  /** Three to five short points above the text, or none. */
  takeaways: string[];
  faqs: { question: string; answer: string }[];
  relatedPostIds: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  /** Shown beside a shared link. Empty: the photo of the post. */
  shareImage: SizedImage | null;
}
