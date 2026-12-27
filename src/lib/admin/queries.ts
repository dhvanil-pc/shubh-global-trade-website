import "server-only";
import { cache } from "react";
import { requireAdmin, requireLogin } from "@/lib/auth/require-admin";
import { categoryFromRow, modelFromRow, productFromRow, serviceFromRow } from "@/lib/catalog/rows";
import {
  clientFromRow,
  faqFromRow,
  pageFromRow,
  projectFromRow,
  settingsFromRow,
  websiteSeoFromRow,
} from "@/lib/site/rows";
import type { CatalogImage, Category } from "@/types/catalog";
import type { Enquiry, EnquiryDetails, EnquiryStatus, EnquirySummary } from "@/types/enquiry";
import type { PageSeo, SiteSettings, SizedImage, WebsiteSeo } from "@/types/site";

/**
 * Reads for the admin panel. Unlike the public site these include hidden items and never use the saved copy.
 * Lists ask only for the columns they show.
 */
type AdminClient = Awaited<ReturnType<typeof requireLogin>>["client"];
interface Answer {
  // The client is not typed per table, so rows are checked or named where they are used.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  error: { code?: string; message: string } | null;
  count?: number | null;
}

/** The address did not contain a valid id. */
const NOT_AN_ID = "22P02";
/** The page asked for lies after the last one. */
const PAST_THE_END = "PGRST103";
/** A column or function that the database gets with the newest version of supabase/1_schema.sql. */
const NOT_THERE_YET = ["42703", "PGRST202"];

/**
 * The admin check and the read run side by side to save a trip to the database. Nothing is returned unless
 * the check passes, and the database itself gives hidden rows to admins only.
 */
async function read(what: string, query: (client: AdminClient) => PromiseLike<Answer>): Promise<Answer> {
  const { client } = await requireLogin();
  const [answer] = await Promise.all([query(client), requireAdmin()]);
  if (answer.error && ![NOT_AN_ID, PAST_THE_END].includes(answer.error.code ?? ""))
    throw new Error(`Could not load ${what}: ${answer.error.message}`);
  return answer;
}

const inOrder =
  (table: string, columns: string, thenBy = "name") =>
  (client: AdminClient) =>
    client.from(table).select(columns).order("sort_order").order(thenBy);

export type ItemTable = "products" | "services" | "projects" | "clients" | "faqs" | "product_models";

/** One line of a list in the panel. */
export interface ItemSummary<Image = CatalogImage> {
  id: string;
  name: string;
  isPublished: boolean;
  image: Image | null;
}

export interface ProductSummary extends ItemSummary {
  slug: string;
  capacityLabel: string | null;
  categoryId: string | null;
  categoryName: string | null;
}

export async function listProducts(): Promise<ProductSummary[]> {
  const { data } = await read(
    "products",
    inOrder(
      "products",
      "id, name, slug, image:images->0, capacity_label, category_id, category:categories(name), is_published",
    ),
  );
  return data.map((row: Record<string, never>) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    image: row.image ?? null,
    capacityLabel: row.capacity_label,
    categoryId: row.category_id,
    categoryName: (row.category as { name: string } | null)?.name ?? null,
    isPublished: row.is_published,
  }));
}

export interface ServiceSummary extends ItemSummary {
  slug: string;
  shortDescription: string;
}

export async function listServices(): Promise<ServiceSummary[]> {
  const { data } = await read(
    "services",
    inOrder("services", "id, name, slug, image:images->0, short_description, is_published"),
  );
  return data.map((row: Record<string, never>) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    image: row.image ?? null,
    shortDescription: row.short_description,
    isPublished: row.is_published,
  }));
}

export async function listCategories(): Promise<Category[]> {
  const { data } = await read("categories", inOrder("categories", "*"));
  return data.map(categoryFromRow);
}

export interface ProjectSummary extends ItemSummary<SizedImage> {
  headline: string;
  groupName: string;
  showOnHome: boolean;
}

export async function listProjects(): Promise<ProjectSummary[]> {
  const { data } = await read(
    "projects",
    inOrder("projects", "id, title, headline, group_name, image, show_on_home, is_published", "created_at"),
  );
  return data.map((row: Record<string, never>) => ({
    id: row.id,
    name: row.title,
    headline: row.headline,
    groupName: row.group_name,
    image: row.image,
    showOnHome: row.show_on_home,
    isPublished: row.is_published,
  }));
}

export async function listClients(): Promise<(ItemSummary<SizedImage> & { detail: string | null })[]> {
  const { data } = await read(
    "clients",
    inOrder("clients", "id, name, detail, logo, is_published", "created_at"),
  );
  return data.map((row: Record<string, never>) => ({
    id: row.id,
    name: row.name,
    detail: row.detail,
    image: row.logo,
    isPublished: row.is_published,
  }));
}

export async function listFaqs(): Promise<(ItemSummary & { answer: string })[]> {
  const { data } = await read(
    "questions",
    inOrder("faqs", "id, question, answer, is_published", "created_at"),
  );
  return data.map((row: Record<string, never>) => ({
    id: row.id,
    name: row.question,
    answer: row.answer,
    image: null,
    isPublished: row.is_published,
  }));
}

/** Names for a menu: categories, services or products to choose from. */
export async function listNames(
  table: "categories" | "services" | "products",
): Promise<{ id: string; name: string }[]> {
  return (await read(table, inOrder(table, "id, name"))).data;
}

/** Addresses on the website that a question can link to. */
export async function listPublishedPaths(
  table: "services" | "products",
): Promise<{ slug: string; name: string }[]> {
  const { data } = await read(table, (client) =>
    client.from(table).select("slug, name").eq("is_published", true).order("sort_order"),
  );
  return data;
}

/** The names of the groups in use, in the order visitors see them. */
export async function listProjectGroups(): Promise<string[]> {
  const { data } = await read("project groups", inOrder("projects", "group_name", "created_at"));
  return [...new Set<string>(data.map((row: { group_name: string }) => row.group_name))];
}

/** A new item goes to the end of its list. */
export async function nextOrder(table: ItemTable | "categories"): Promise<number> {
  const { data } = await read("the order", (client) =>
    client.from(table).select("sort_order").order("sort_order", { ascending: false }).limit(1),
  );
  return Math.min(9999, (data[0]?.sort_order ?? 0) + 10);
}

const findIn =
  <T>(table: ItemTable, convert: (row: unknown) => T) =>
  async (id: string): Promise<T | null> => {
    const { data } = await read("the item", (client) =>
      client.from(table).select("*").eq("id", id).maybeSingle(),
    );
    return data ? convert(data) : null;
  };

/** Products and services have a short name of their own, so their addresses in the panel use it. An ID still works. */
const findByName =
  <T>(table: ItemTable, convert: (row: unknown) => T) =>
  async (nameOrId: string): Promise<T | null> => {
    const column = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(nameOrId) ? "id" : "slug";
    const { data } = await read("the item", (client) =>
      client.from(table).select("*").eq(column, nameOrId).maybeSingle(),
    );
    return data ? convert(data) : null;
  };

export const findProduct = findByName("products", productFromRow);
export const findService = findByName("services", serviceFromRow);
export const findProject = findIn("projects", projectFromRow);
export const findClient = findIn("clients", clientFromRow);
export const findFaq = findIn("faqs", faqFromRow);
export const findModel = findIn("product_models", modelFromRow);

/** Null only while the table is empty. */
export async function readSettings(): Promise<SiteSettings | null> {
  const { data } = await read("the settings", (client) =>
    client.from("site_settings").select("*").maybeSingle(),
  );
  return data ? settingsFromRow(data) : null;
}

export async function listPageSeo(): Promise<PageSeo[]> {
  const { data } = await read("the search texts", (client) => client.from("page_seo").select("*"));
  return data.map(pageFromRow);
}

export async function readWebsiteSeo(): Promise<WebsiteSeo> {
  const { data } = await read("the search settings", (client) =>
    client.from("site_settings").select("*").maybeSingle(),
  );
  return websiteSeoFromRow(data);
}

/** A product or service with its words in Google. */
export interface ItemSeo {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  title: string | null;
  description: string | null;
  isPublished: boolean;
}

export async function listItemSeo(table: "products" | "services"): Promise<ItemSeo[]> {
  const { data } = await read(
    table,
    inOrder(table, "id, slug, name, short_description, seo_title, seo_description, is_published"),
  );
  return data.map((row: Record<string, never>) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.short_description,
    title: row.seo_title,
    description: row.seo_description,
    isPublished: row.is_published,
  }));
}

/** Every model with the name of its product, in the order visitors see them. */
export async function listModels(): Promise<
  {
    id: string;
    name: string;
    capacity: string | null;
    price: string | null;
    image: CatalogImage | null;
    isPublished: boolean;
    productName: string;
  }[]
> {
  const { data } = await read("the models", (client) =>
    client
      .from("product_models")
      .select("id, name, capacity, price, images, is_published, products(name)")
      .order("sort_order")
      .order("name"),
  );
  return (data ?? []).map((row: Record<string, never>) => ({
    id: row.id as string,
    name: row.name as string,
    capacity: row.capacity as string | null,
    price: row.price as string | null,
    image: ((row.images ?? []) as CatalogImage[])[0] ?? null,
    isPublished: row.is_published as boolean,
    productName: (row.products as { name: string } | null)?.name ?? "No product",
  }));
}

// ---------------------------------------------------------------- enquiries

export const ENQUIRIES_PER_PAGE = 20;

/**
 * Every word has to appear somewhere in the enquiry. A phone number is found with or without spaces,
 * and with or without +91.
 */
function searchWords(query: string): string[] {
  const digits = query.replace(/\D/g, "");
  if (digits.length >= 4 && /^[+\d\s().-]+$/.test(query)) return [digits.slice(-10)];
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replaceAll("*", "").replace(/[\\%_]/g, "\\$&"))
    .filter(Boolean)
    .slice(0, 6);
}

export async function listEnquiries({
  status,
  query,
  page,
}: {
  status: EnquiryStatus | null;
  query: string;
  page: number;
}): Promise<{ items: EnquirySummary[]; total: number; readAt: number }> {
  const first = (page - 1) * ENQUIRIES_PER_PAGE;
  const { data, count } = await read("enquiries", async (client) => {
    const list = (hasFollowUps: boolean) => {
      const columns = "id, kind, name, phone, item, location, status, created_at";
      let request = client
        .from("enquiries")
        .select(hasFollowUps ? `${columns}, follow_up_at` : columns, { count: "exact" });
      if (status) request = request.eq("status", status);
      for (const word of searchWords(query)) request = request.ilike("search_text", `%${word}%`);
      // Follow-ups: what is due first stands first.
      if (status === "follow_up" && hasFollowUps) request = request.order("follow_up_at");
      return request.order("created_at", { ascending: false }).range(first, first + ENQUIRIES_PER_PAGE - 1);
    };
    const answer = await list(true);
    return NOT_THERE_YET.includes(answer.error?.code ?? "") ? list(false) : answer;
  });
  return {
    items: (data ?? []).map((row: Record<string, never>) => ({
      ...row,
      followUpAt: row.follow_up_at ?? null,
      createdAt: row.created_at,
    })),
    total: count ?? 0,
    readAt: Date.now(),
  };
}

/** One enquiry with its notes, its history and the ones beside it, in one trip to the database. */
export async function findEnquiry(id: string): Promise<(EnquiryDetails & { readAt: number }) | null> {
  const { data } = await read("the enquiry", async (client) => {
    const answer = await client.rpc("enquiry_details", { enquiry: id });
    if (!NOT_THERE_YET.includes(answer.error?.code ?? "")) return answer;
    const { data: enquiry, error } = await client
      .from("enquiries")
      .select("id, kind, name, phone, email, company, item, capacity, location, message, status, created_at")
      .eq("id", id)
      .maybeSingle();
    return { data: enquiry && { enquiry }, error };
  });
  if (!data) return null;
  const { enquiry: row, notes, events, previous, next } = data;
  return {
    enquiry: {
      ...row,
      followUpAt: row.follow_up_at ?? null,
      followUpNote: row.follow_up_note ?? "",
      createdAt: row.created_at,
    },
    previous: previous ?? null,
    next: next ?? null,
    record: notes ? { notes, events } : null,
    readAt: Date.now(),
  };
}

/** For the number in the menu and on the "New" tab, read once. The menu must keep working when this fails. */
export const countNewEnquiries = cache(async (): Promise<number> => {
  const { client } = await requireLogin();
  const { count, error } = await client
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");
  if (error) console.error(`[admin] New enquiries could not be counted: ${error.message}`);
  return count ?? 0;
});

// ---------------------------------------------------------------- dashboard

interface Shown {
  total: number;
  visible: number;
}

export interface Activity {
  id: number;
  /** The table it happened in. */
  area: string;
  action: "added" | "changed" | "shown" | "hidden" | "deleted";
  item_id: string | null;
  item_name: string;
  created_at: string;
}

export interface DashboardSummary {
  products: Shown;
  services: Shown;
  projects: Shown;
  clients: Shown;
  /** The last three are missing until the newest version of the database function is in place. */
  models?: Shown;
  faqs?: Shown;
  /** One entry for each of the last 30 days, the oldest first. The day is written as 2026-12-31. */
  trend?: { day: string; count: number }[];
  enquiries: { new: number; contacted: number; total: number; this_month: number; last_month: number };
  /** The five latest without an answer. */
  pending: (Pick<Enquiry, "id" | "kind" | "name" | "phone" | "item" | "location"> & { created_at: string })[];
  /** The last 90 days. */
  most_asked: { item: string; count: number }[];
  activity: Activity[];
}

/** Everything on the dashboard in one trip to the database. */
export async function readDashboard(): Promise<DashboardSummary & { readAt: number }> {
  const { data } = await read("the dashboard", (client) => client.rpc("dashboard_summary"));
  return { ...data, readAt: Date.now() };
}
