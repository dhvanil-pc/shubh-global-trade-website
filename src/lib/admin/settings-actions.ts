"use server";

import { updateTag } from "next/cache";
import { savedPages } from "@/content/page-meta";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { INVALID } from "@/lib/admin/save-item";
import { requireAdmin } from "@/lib/auth/require-admin";
import { settingsToRow } from "@/lib/site/rows";
import { CONTENT_TAG } from "@/lib/supabase/cached-reader";
import { pageSeoSchema, settingsSchema } from "@/schemas/site";

/** The one row of business details. It is made on the first save if the database is new. */
export async function saveSettings(input: unknown): Promise<ActionResult> {
  const { client } = await requireAdmin();
  const { data } = settingsSchema.safeParse(input);
  if (!data) return failure(INVALID);
  const { error } = await client.from("site_settings").upsert({ id: true, ...settingsToRow(data) });
  if (error) return databaseFailure(error);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}

/** Title and text in Google for one of the fixed pages. */
export async function savePageSeo(path: string, input: unknown): Promise<ActionResult> {
  const { client } = await requireAdmin();
  const { data } = pageSeoSchema.safeParse(input);
  if (!data || !savedPages.some((page) => page.path === path)) return failure(INVALID);
  const { error } = await client.from("page_seo").upsert({ path, ...data });
  if (error) return databaseFailure(error);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}
