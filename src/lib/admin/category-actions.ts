"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { GONE, idSchema, INVALID, withoutPlace } from "@/lib/admin/save-item";
import { admitAdmin } from "@/lib/auth/require-admin";
import { categoryToRow } from "@/lib/catalog/rows";
import { CONTENT_TAG } from "@/lib/supabase/cached-reader";
import { categorySchema } from "@/schemas/catalog";

const movesSchema = z
  .array(z.object({ productId: idSchema, categoryId: idSchema.nullable() }))
  .min(1)
  .max(500);

/** Puts products in a category, or in none. A product is in one category at a time. */
export async function moveProducts(input: z.infer<typeof movesSchema>): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const parsed = movesSchema.safeParse(input);
  if (!parsed.success) return failure(INVALID);
  const groups = Map.groupBy(parsed.data, (move) => move.categoryId);
  const results = await Promise.all(
    [...groups].map(([categoryId, moves]) =>
      client
        .from("products")
        .update({ category_id: categoryId })
        .in(
          "id",
          moves.map((move) => move.productId),
        )
        .select("id"),
    ),
  );
  // Also after a failure: some products may already have moved.
  updateTag(CONTENT_TAG);
  const problem = results.find((result) => result.error)?.error;
  if (problem) return databaseFailure(problem);
  const moved = results.reduce((sum, result) => sum + (result.data?.length ?? 0), 0);
  return moved === 0 ? failure(GONE) : { ok: true, data: undefined };
}

export async function saveCategory(id: string | null, input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success || (id !== null && !idSchema.safeParse(id).success)) return failure(INVALID);
  const row = categoryToRow(parsed.data);
  const { data, error } = id
    ? await client.from("categories").update(withoutPlace(row)).eq("id", id).select("id")
    : await client.from("categories").insert(row).select("id");
  // The link name is made from the category name, so a clash means the name is taken.
  if (error?.code === "23505")
    return failure("There is already a category with this name. Choose another one.");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  if (!idSchema.safeParse(id).success) return failure(INVALID);
  const { data, error } = await client.from("categories").delete().eq("id", id).select("id");
  if (error?.code === "23503")
    return failure("This category still has products. Move them to another category first.");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}
