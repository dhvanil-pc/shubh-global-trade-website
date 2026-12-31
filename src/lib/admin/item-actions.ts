"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { picturesIn, removeUnusedImages } from "@/lib/admin/images";
import type { ItemTable } from "@/lib/admin/queries";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { GONE, idSchema, INVALID, itemTableSchema, oldPictures, saveItem } from "@/lib/admin/save-item";
import { admitAdmin } from "@/lib/auth/require-admin";
import { modelToRow, productToRow, serviceToRow } from "@/lib/catalog/rows";
import { postToRow } from "@/lib/blog/rows";
import { clientToRow, faqToRow, projectToRow } from "@/lib/site/rows";
import { CONTENT_TAG } from "@/lib/supabase/cached-reader";
import { postSchema } from "@/schemas/blog";
import { modelSchema, productSchema, serviceSchema } from "@/schemas/catalog";
import { clientSchema, faqSchema, projectSchema } from "@/schemas/site";

/** Products, services, projects, clients, questions and blog posts: saving, showing, ordering and deleting. */

export async function saveProduct(id: string | null, input: unknown) {
  const [admin, before] = await Promise.all([admitAdmin(), oldPictures("products", id)]);
  if (!admin.ok) return admin;
  const { data } = productSchema.safeParse(input);
  return data ? saveItem(admin, "products", id, productToRow(data), before) : failure(INVALID);
}

export async function saveModel(id: string | null, input: unknown) {
  const [admin, before] = await Promise.all([admitAdmin(), oldPictures("product_models", id)]);
  if (!admin.ok) return admin;
  const { data } = modelSchema.safeParse(input);
  return data ? saveItem(admin, "product_models", id, modelToRow(data), before) : failure(INVALID);
}

export async function saveService(id: string | null, input: unknown) {
  const [admin, before] = await Promise.all([admitAdmin(), oldPictures("services", id)]);
  if (!admin.ok) return admin;
  const { data } = serviceSchema.safeParse(input);
  return data ? saveItem(admin, "services", id, serviceToRow(data), before) : failure(INVALID);
}

export async function saveProject(id: string | null, input: unknown) {
  const [admin, before] = await Promise.all([admitAdmin(), oldPictures("projects", id)]);
  if (!admin.ok) return admin;
  const { data } = projectSchema.safeParse(input);
  return data ? saveItem(admin, "projects", id, projectToRow(data), before) : failure(INVALID);
}

export async function saveClient(id: string | null, input: unknown) {
  const [admin, before] = await Promise.all([admitAdmin(), oldPictures("clients", id)]);
  if (!admin.ok) return admin;
  const { data } = clientSchema.safeParse(input);
  if (!data) return failure(INVALID);
  const logo = { ...data.logo, alt: `${data.name} logo` };
  return saveItem(admin, "clients", id, clientToRow({ ...data, logo }), before);
}

export async function saveFaq(id: string | null, input: unknown) {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { data } = faqSchema.safeParse(input);
  return data ? saveItem(admin, "faqs", id, faqToRow(data)) : failure(INVALID);
}

export async function savePost(id: string | null, input: unknown) {
  const [admin, before] = await Promise.all([admitAdmin(), oldPictures("blog_posts", id)]);
  if (!admin.ok) return admin;
  const { data } = postSchema.safeParse(input);
  return data ? saveItem(admin, "blog_posts", id, postToRow(data), before) : failure(INVALID);
}

/** What a value refused by the rules of the table means. A blog post only goes live when it is complete. */
const UNFINISHED_POST =
  "This post is not finished. Open it and check that it has a summary, a photo and a text, then try again.";

export async function setPublished(table: string, id: string, isPublished: boolean): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const parsed = z
    .object({ table: itemTableSchema, id: idSchema, isPublished: z.boolean() })
    .safeParse({ table, id, isPublished });
  if (!parsed.success) return failure(INVALID);
  const { data, error } = await client
    .from(parsed.data.table)
    .update({ is_published: parsed.data.isPublished })
    .eq("id", parsed.data.id)
    .select("id");
  if (error?.code === "23514" && parsed.data.table === "blog_posts") return failure(UNFINISHED_POST);
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}

const LIST_PATHS: Record<ItemTable, string> = {
  products: ADMIN_ROUTES.products,
  services: ADMIN_ROUTES.services,
  projects: ADMIN_ROUTES.projects,
  clients: ADMIN_ROUTES.clients,
  faqs: ADMIN_ROUTES.faqs,
  product_models: ADMIN_ROUTES.models,
  blog_posts: ADMIN_ROUTES.blog,
};

/** Deletes one item from its own page, then opens the list it belonged to. */
export async function deleteItem(table: string, id: string): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client, connection } = admin;
  const parsed = z.object({ table: itemTableSchema, id: idSchema }).safeParse({ table, id });
  if (!parsed.success) return failure(INVALID);
  const { data, error } = await client.from(parsed.data.table).delete().eq("id", parsed.data.id).select("*");
  // The database keeps a product as long as models belong to it.
  if (error?.code === "23503" && parsed.data.table === "products")
    return failure(
      "This product still has models. Open Product Range, then delete them or choose another product for them.",
    );
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(CONTENT_TAG);
  after(() => removeUnusedImages(client, connection.url, picturesIn(data[0])));
  redirect(`${LIST_PATHS[parsed.data.table]}?deleted=1`);
}

/** Saves the order of a whole list in one step: everything gets its new place, or nothing does. */
export async function saveOrder(table: string, ids: string[]): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const parsed = z
    .object({
      // Blog posts stand in the order of their dates.
      list: z.enum([...itemTableSchema.exclude(["blog_posts"]).options, "categories", "blog_categories"]),
      ids: z.array(idSchema).min(1).max(500),
    })
    .safeParse({ list: table, ids });
  if (!parsed.success) return failure(INVALID);
  const { error } = await client.rpc("save_order", parsed.data);
  if (error) return databaseFailure(error);
  updateTag(CONTENT_TAG);
  return { ok: true, data: undefined };
}
