"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import { hasOnlyOwnImages, removeUnusedImages } from "@/lib/admin/images";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { CATALOG_TAG } from "@/lib/catalog";
import { categoryToRow, productToRow, serviceToRow } from "@/lib/catalog/rows";
import { categorySchema, productSchema, serviceSchema } from "@/schemas/catalog";
import type { CatalogImage } from "@/types/catalog";

const INVALID = "Some fields need attention. Check the form and try again.";
const GONE = "This item no longer exists. Go back to the list and refresh.";

const idSchema = z.guid();
const itemTableSchema = z.enum(["products", "services"]);

/** Creates (id is null) or updates one product or service. */
async function saveItem(
  table: "products" | "services",
  id: string | null,
  row: { images: CatalogImage[] },
): Promise<ActionResult<{ id: string }>> {
  const { client, connection } = await requireAdmin();
  if (id !== null && !idSchema.safeParse(id).success) return failure(GONE);
  if (!hasOnlyOwnImages(row.images, connection.url))
    return failure("Upload photos here instead of linking to another website.");

  if (id === null) {
    const { data, error } = await client.from(table).insert(row).select("id").single();
    if (error) return databaseFailure(error);
    updateTag(CATALOG_TAG);
    return { ok: true, data: { id: data.id } };
  }

  const { data: before } = await client.from(table).select("images").eq("id", id).maybeSingle();
  const { data, error } = await client.from(table).update(row).eq("id", id).select("id").maybeSingle();
  if (error) return databaseFailure(error);
  if (!data) return failure(GONE);
  updateTag(CATALOG_TAG);
  await removeUnusedImages(client, connection.url, before?.images ?? []);
  return { ok: true, data: { id: data.id } };
}

export async function saveProduct(id: string | null, input: unknown) {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  return parsed.success ? saveItem("products", id, productToRow(parsed.data)) : failure(INVALID);
}

export async function saveService(id: string | null, input: unknown) {
  await requireAdmin();
  const parsed = serviceSchema.safeParse(input);
  return parsed.success ? saveItem("services", id, serviceToRow(parsed.data)) : failure(INVALID);
}

export async function setPublished(table: string, id: string, isPublished: boolean): Promise<ActionResult> {
  const { client } = await requireAdmin();
  const parsed = z
    .object({ table: itemTableSchema, id: idSchema, isPublished: z.boolean() })
    .safeParse({ table, id, isPublished });
  if (!parsed.success) return failure(INVALID);
  const { data, error } = await client
    .from(parsed.data.table)
    .update({ is_published: parsed.data.isPublished })
    .eq("id", parsed.data.id)
    .select("id");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CATALOG_TAG);
  return { ok: true, data: undefined };
}

export async function deleteItem(table: string, id: string): Promise<ActionResult> {
  const { client, connection } = await requireAdmin();
  const parsed = z.object({ table: itemTableSchema, id: idSchema }).safeParse({ table, id });
  if (!parsed.success) return failure(INVALID);
  const { data, error } = await client
    .from(parsed.data.table)
    .delete()
    .eq("id", parsed.data.id)
    .select("images");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CATALOG_TAG);
  await removeUnusedImages(client, connection.url, data[0].images);
  return { ok: true, data: undefined };
}

export async function saveCategory(id: string | null, input: unknown): Promise<ActionResult> {
  const { client } = await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success || (id !== null && !idSchema.safeParse(id).success)) return failure(INVALID);
  const row = categoryToRow(parsed.data);
  const { data, error } = id
    ? await client.from("categories").update(row).eq("id", id).select("id")
    : await client.from("categories").insert(row).select("id");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CATALOG_TAG);
  return { ok: true, data: undefined };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const { client } = await requireAdmin();
  if (!idSchema.safeParse(id).success) return failure(INVALID);
  const { data, error } = await client.from("categories").delete().eq("id", id).select("id");
  if (error?.code === "23503")
    return failure("This category still has products. Move them to another category first.");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CATALOG_TAG);
  return { ok: true, data: undefined };
}
