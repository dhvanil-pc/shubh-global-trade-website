import { z } from "zod";
import { sizedImage } from "@/lib/site/rows";
import type { BlogPost } from "@/types/blog";

/** A row of "blog_posts" and its translation to the type used by the site. Rows are checked, not trusted. */
const postRow = z.object({
  id: z.string(),
  slug: z.string().min(1),
  name: z.string().min(1),
  short_description: z.string(),
  body: z.string(),
  image: sizedImage.nullable(),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  is_published: z.boolean(),
  publish_at: z.string().nullable(),
  updated_at: z.string().optional(),
});

export function postFromRow(input: unknown): BlogPost {
  const row = postRow.parse(input);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    body: row.body,
    image: row.image,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    isPublished: row.is_published,
    publishAt: row.publish_at,
    updatedAt: row.updated_at,
  };
}

/** Without a date, a post that goes live gets the time of the database. The words in Google have their own form. */
export function postToRow(post: Omit<BlogPost, "id" | "seoTitle" | "seoDescription">) {
  return {
    slug: post.slug,
    name: post.name,
    short_description: post.shortDescription,
    body: post.body,
    image: post.image,
    is_published: post.isPublished,
    publish_at: post.publishAt,
  };
}
