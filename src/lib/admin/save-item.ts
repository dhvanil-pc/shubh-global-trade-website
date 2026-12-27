import "server-only";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { hasOnlyOwnImages, picturesIn, removeUnusedImages } from "@/lib/admin/images";
import type { ItemTable } from "@/lib/admin/queries";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import type { requireAdmin } from "@/lib/auth/require-admin";
import { CONTENT_TAG } from "@/lib/supabase/cached-reader";

export const INVALID = "Some fields need attention. Check the form and try again.";
export const GONE = "This item no longer exists. Go back to the list and refresh.";

export const idSchema = z.guid();
export const itemTableSchema = z.enum([
  "products",
  "services",
  "projects",
  "clients",
  "faqs",
  "product_models",
]);

/** Creates (id is null) or updates one item. The caller has already checked the admin and the values. */
export async function saveItem(
  { client, connection }: Awaited<ReturnType<typeof requireAdmin>>,
  table: ItemTable,
  id: string | null,
  row: Record<string, unknown>,
): Promise<ActionResult<{ id: string }>> {
  if (id !== null && !idSchema.safeParse(id).success) return failure(GONE);
  if (!hasOnlyOwnImages(picturesIn(row), connection.url))
    return failure("Upload photos here instead of linking to another website.");

  if (id === null) {
    const { data, error } = await client.from(table).insert(row).select("id").single();
    if (error) return databaseFailure(error);
    updateTag(CONTENT_TAG);
    return { ok: true, data: { id: data.id } };
  }

  const { data: before } = await client.from(table).select("*").eq("id", id).maybeSingle();
  const { data, error } = await client.from(table).update(row).eq("id", id).select("id").maybeSingle();
  if (error) return databaseFailure(error);
  if (!data) return failure(GONE);
  updateTag(CONTENT_TAG);
  // Photo clean-up runs after the reply, so the person saving does not wait for it.
  after(() => removeUnusedImages(client, connection.url, picturesIn(before ?? {})));
  return { ok: true, data: { id: data.id } };
}
