import type { SizedImage } from "@/types/site";

/** Draft: only the owner sees it. Scheduled: it goes live by itself on its date. Live: visitors can read it. */
export type PostState = "draft" | "scheduled" | "live";

export interface BlogPost {
  id: string;
  slug: string;
  /** The title. */
  name: string;
  /** The summary: on the cards, under the title, and in Google until other words are written. */
  shortDescription: string;
  /** The text, with the few marks that src/lib/blog/text.ts knows. */
  body: string;
  /** Only a draft can be without one. */
  image: SizedImage | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  /** From when visitors can read it. Empty on a draft that never had a date. */
  publishAt: string | null;
  updatedAt?: string;
}
