import "server-only";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import {
  hasOnlyOwnImages,
  namesDeletedPhoto,
  picturesIn,
  removeUnusedImages,
  type Picture,
} from "@/lib/admin/images";
import type { ItemTable } from "@/lib/admin/queries";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { loginForReading, type requireAdmin } from "@/lib/auth/require-admin";
import { CONTENT_TAG } from "@/lib/supabase/cached-reader";

export const INVALID = "Some fields need attention. Check the form and try again.";
export const GONE = "This item no longer exists. Go back to the list and refresh.";
const DELETED_PICTURE =
  "A photo in this form was replaced in another window. Remove it here and add it again, then save.";
export const FOREIGN_PICTURE = "Upload photos here instead of linking to another website.";

export const idSchema = z.guid();
export const itemTableSchema = z.enum([
  "products",
  "services",
  "projects",
  "clients",
  "faqs",
  "product_models",
  "blog_posts",
]);

/** The place in a list is changed by saveOrder() only: a form that was open for a while holds an old one. */
export const withoutPlace = (row: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(row).filter(([column]) => column !== "sort_order"));

const PICTURE_COLUMN = {
  products: "images",
  services: "images",
  product_models: "images",
  projects: "image",
  clients: "logo",
  blog_posts: "image, share_image, body",
};

/**
 * The pictures of an item before it is saved. Ask for them beside admitAdmin(), never without it: saving
 * then does not wait for one more trip to the database.
 */
export async function oldPictures(table: keyof typeof PICTURE_COLUMN, id: string | null): Promise<Picture[]> {
  const login = await loginForReading();
  if (!login || !idSchema.safeParse(id).success) return [];
  const { data } = await login.client.from(table).select(PICTURE_COLUMN[table]).eq("id", id).maybeSingle();
  return picturesIn((data as Record<string, unknown> | null) ?? {});
}

/** Creates (id is null) or updates one item. The caller has already checked the admin and the values. */
export async function saveItem(
  { client, connection }: Awaited<ReturnType<typeof requireAdmin>>,
  table: ItemTable,
  id: string | null,
  row: Record<string, unknown>,
  before: Picture[] = [],
): Promise<ActionResult<{ id: string }>> {
  if (id !== null && !idSchema.safeParse(id).success) return failure(GONE);
  if (!hasOnlyOwnImages(picturesIn(row), connection.url)) return failure(FOREIGN_PICTURE);

  if (id === null) {
    const { data, error } = await client.from(table).insert(row).select("id").single();
    if (error) return databaseFailure(error);
    updateTag(CONTENT_TAG);
    return { ok: true, data: { id: data.id } };
  }

  if (await namesDeletedPhoto(client, connection.url, picturesIn(row), before))
    return failure(DELETED_PICTURE);
  const { data, error } = await client
    .from(table)
    .update(withoutPlace(row))
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return databaseFailure(error);
  if (!data) return failure(GONE);
  updateTag(CONTENT_TAG);
  // Photo clean-up runs after the reply, so the person saving does not wait for it.
  after(() => removeUnusedImages(client, connection.url, before));
  return { ok: true, data: { id: data.id } };
}
