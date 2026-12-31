"use server";

import { updateTag } from "next/cache";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { GONE, idSchema, INVALID, withoutPlace } from "@/lib/admin/save-item";
import { admitAdmin } from "@/lib/auth/require-admin";
import { CONTENT_TAG } from "@/lib/supabase/cached-reader";
import { blogCategorySchema } from "@/schemas/blog";

/** The groups of the blog. They are apart from the categories of the products. */
export async function saveBlogCategory(id: string | null, input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const { data: values } = blogCategorySchema.safeParse(input);
  if (!values || (id !== null && !idSchema.safeParse(id).success)) return failure(INVALID);
  const { sortOrder, ...words } = values;
  const row = { ...words, sort_order: sortOrder };
  const { data, error } = id
    ? await client.from("blog_categories").update(withoutPlace(row)).eq("id", id).select("id")
    : await client.from("blog_categories").insert(row).select("id");
  if (error?.code === "23505")
    return failure("There is already a category with this name. Choose another one.");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}

/** The posts stay. The database takes the category away from them. */
export async function deleteBlogCategory(id: string): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  if (!idSchema.safeParse(id).success) return failure(INVALID);
  const { data, error } = await client.from("blog_categories").delete().eq("id", id).select("id");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}
