import { z } from "zod";
import { sizedImage } from "@/lib/site/rows";
import type { BlogCategory, BlogPost, PostCard } from "@/types/blog";

/** Rows of the blog tables and their translation to the types used by the site. Rows are checked, not trusted. */
const cardFields = {
  id: z.string(),
  slug: z.string().min(1),
  name: z.string().min(1),
  short_description: z.string(),
  image: sizedImage.nullable(),
  category_id: z.string().nullable(),
  is_featured: z.boolean(),
  word_count: z.number(),
  related_product_ids: z.array(z.string()),
  related_service_ids: z.array(z.string()),
  canonical_url: z.string().nullable(),
  is_published: z.boolean(),
  publish_at: z.string().nullable(),
  updated_at: z.string().optional(),
};
const cardRow = z.object(cardFields);

/** The columns of a card, so a list never reads the texts of all posts. */
export const CARD_COLUMNS = Object.keys(cardFields).join(", ");

const postRow = z.object({
  ...cardFields,
  body: z.string(),
  author: z.string().nullable(),
  takeaways: z.array(z.string()),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
  related_post_ids: z.array(z.string()),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  share_image: sizedImage.nullable(),
});

const toCard = (row: z.infer<typeof cardRow>): PostCard => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  shortDescription: row.short_description,
  image: row.image,
  categoryId: row.category_id,
  isFeatured: row.is_featured,
  wordCount: row.word_count,
  relatedProductIds: row.related_product_ids,
  relatedServiceIds: row.related_service_ids,
  canonicalUrl: row.canonical_url,
  isPublished: row.is_published,
  publishAt: row.publish_at,
  updatedAt: row.updated_at,
});

export const cardFromRow = (input: unknown): PostCard => toCard(cardRow.parse(input));

export function postFromRow(input: unknown): BlogPost {
  const row = postRow.parse(input);
  return {
    ...toCard(row),
    body: row.body,
    author: row.author,
    takeaways: row.takeaways,
    faqs: row.faqs,
    relatedPostIds: row.related_post_ids,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    shareImage: row.share_image,
  };
}

/** Without a date, a post that goes live gets the time of the database, which also counts the words. */
export function postToRow(post: Omit<BlogPost, "id" | "wordCount" | "updatedAt">) {
  return {
    slug: post.slug,
    name: post.name,
    short_description: post.shortDescription,
    body: post.body,
    image: post.image,
    category_id: post.categoryId,
    author: post.author,
    takeaways: post.takeaways,
    faqs: post.faqs,
    related_product_ids: post.relatedProductIds,
    related_service_ids: post.relatedServiceIds,
    related_post_ids: post.relatedPostIds,
    seo_title: post.seoTitle,
    seo_description: post.seoDescription,
    share_image: post.shareImage,
    canonical_url: post.canonicalUrl,
    is_featured: post.isFeatured,
    is_published: post.isPublished,
    publish_at: post.publishAt,
  };
}

const categoryRow = z.object({
  id: z.string(),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  sort_order: z.number(),
});

export function blogCategoryFromRow(input: unknown): BlogCategory {
  const row = categoryRow.parse(input);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
  };
}

/** An address that a live post had before. */
const movedRow = z.object({ old_slug: z.string(), post_id: z.string() });
export function movedFromRow(input: unknown): { oldSlug: string; postId: string } {
  const row = movedRow.parse(input);
  return { oldSlug: row.old_slug, postId: row.post_id };
}
