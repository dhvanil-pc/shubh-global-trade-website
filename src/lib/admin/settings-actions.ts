"use server";

import { updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { savedPages } from "@/content/page-meta";
import { hasOnlyOwnImages, picturesIn, removeUnusedImages } from "@/lib/admin/images";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { FOREIGN_PICTURE, GONE, idSchema, INVALID } from "@/lib/admin/save-item";
import { admitAdmin } from "@/lib/auth/require-admin";
import { settingsToRow, websiteSeoToRow } from "@/lib/site/rows";
import { CONTENT_TAG } from "@/lib/supabase/cached-reader";
import { itemSeoSchema, pageSeoSchema, settingsSchema, websiteSeoSchema } from "@/schemas/site";

/** The one row of business details. It is made on the first save if the database is new. */
export async function saveSettings(input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client, connection } = admin;
  const { data } = settingsSchema.safeParse(input);
  if (!data) return failure(INVALID);
  const row = settingsToRow(data);
  if (!hasOnlyOwnImages(picturesIn(row), connection.url)) return failure(FOREIGN_PICTURE);
  const { data: before } = await client.from("site_settings").select("*").eq("id", true).maybeSingle();
  const { error } = await client.from("site_settings").upsert({ id: true, ...row });
  if (error) return databaseFailure(error);
  updateTag(CONTENT_TAG);
  after(() => removeUnusedImages(client, connection.url, picturesIn(before ?? {})));
  return { ok: true, data: undefined };
}

/** Words in Google and the share picture of one of the fixed pages. */
export async function savePageSeo(path: string, input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client, connection } = admin;
  const { data } = pageSeoSchema.safeParse(input);
  if (!data || !savedPages.some((page) => page.path === path)) return failure(INVALID);
  const { shareImage, ...words } = data;
  if (!hasOnlyOwnImages(picturesIn({ share_image: shareImage }), connection.url))
    return failure(FOREIGN_PICTURE);
  const { data: before, error: unread } = await client
    .from("page_seo")
    .select("*")
    .eq("path", path)
    .maybeSingle();
  // Without the old row, a picture that was taken out would stay and still be called saved.
  if (unread) return databaseFailure(unread);
  const old = picturesIn(before ?? {});
  const { error } = await client.from("page_seo").upsert({
    path,
    ...words,
    // Only when there is something to change, so the words can be saved in an older database too.
    ...((shareImage || old.length > 0) && { share_image: shareImage }),
  });
  if (error) return databaseFailure(error);
  updateTag(CONTENT_TAG);
  after(() => removeUnusedImages(client, connection.url, old));
  return { ok: true, data: undefined };
}

/** What has words in Google of its own. */
const seoTables = z.enum(["products", "services", "blog_posts"]);

/** Words in Google of a product, a service or a blog post. Everything else about it stays as it is. */
export async function saveItemSeo(table: string, id: string, input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const { data } = itemSeoSchema.safeParse(input);
  const { data: known } = seoTables.safeParse(table);
  if (!data || !known) return failure(INVALID);
  if (!idSchema.safeParse(id).success) return failure(GONE);
  const { data: saved, error } = await client
    .from(known)
    .update({ seo_title: data.title, seo_description: data.description })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return databaseFailure(error);
  if (!saved) return failure(GONE);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}

/** The share picture of the whole website, and the codes of Google and Bing. */
export async function saveWebsiteSeo(input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client, connection } = admin;
  const { data } = websiteSeoSchema.safeParse(input);
  if (!data) return failure(INVALID);
  const row = websiteSeoToRow(data);
  if (!hasOnlyOwnImages(picturesIn(row), connection.url)) return failure(FOREIGN_PICTURE);
  const { data: before } = await client.from("site_settings").select("*").eq("id", true).maybeSingle();
  const { data: saved, error } = await client
    .from("site_settings")
    .update(row)
    .eq("id", true)
    .select("id")
    .maybeSingle();
  if (error) return databaseFailure(error);
  if (!saved) return failure("Open Website Settings, press Save changes there, and then try again.");
  updateTag(CONTENT_TAG);
  after(() => removeUnusedImages(client, connection.url, picturesIn(before ?? {})));
  return { ok: true, data: undefined };
}
