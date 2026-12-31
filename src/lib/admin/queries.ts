import "server-only";
import { cache } from "react";
import { dateRange, type EnquiryView } from "@/lib/admin/enquiry-view";
import { requireAdmin, requireLogin } from "@/lib/auth/require-admin";
import { blogCategoryFromRow, postFromRow } from "@/lib/blog/rows";
import { postState } from "@/lib/blog/state";
import { categoryFromRow, modelFromRow, productFromRow, serviceFromRow } from "@/lib/catalog/rows";
import {
  clientFromRow,
  faqFromRow,
  pageFromRow,
  projectFromRow,
  settingsFromRow,
  websiteSeoFromRow,
} from "@/lib/site/rows";
import type { BlogCategory } from "@/types/blog";
import type { CatalogImage, Category } from "@/types/catalog";
import {
  ENQUIRY_STATUSES,
  type Enquiry,
  type EnquiryDetails,
  type EnquiryStatus,
  type EnquirySummary,
} from "@/types/enquiry";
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

export type ItemTable =
  "products" | "services" | "projects" | "clients" | "faqs" | "product_models" | "blog_posts";

/** One line of a list in the panel. */
export interface ItemSummary<Image = CatalogImage> {
  id: string;
  name: string;
  isPublished: boolean;
  image: Image | null;
  createdAt: string;
}

type Row = Record<string, never>;

export interface ProductSummary extends ItemSummary {
  slug: string;
  capacityLabel: string | null;
  categoryId: string | null;
  categoryName: string | null;
  /** All its models, also the hidden ones. */
  modelCount: number;
}

export async function listProducts(): Promise<ProductSummary[]> {
  const { data } = await read(
    "products",
    inOrder(
      "products",
      "id, name, slug, image:images->0, capacity_label, category_id, category:categories(name), models:product_models(id), is_published, created_at",
    ),
  );
  return data.map((row: Row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    image: row.image ?? null,
    capacityLabel: row.capacity_label,
    categoryId: row.category_id,
    categoryName: (row.category as { name: string } | null)?.name ?? null,
    modelCount: ((row.models ?? []) as unknown[]).length,
    isPublished: row.is_published,
    createdAt: row.created_at,
  }));
}

export interface ServiceSummary extends ItemSummary {
  slug: string;
  shortDescription: string;
}

export async function listServices(): Promise<ServiceSummary[]> {
  const { data } = await read(
    "services",
    inOrder("services", "id, name, slug, image:images->0, short_description, is_published, created_at"),
  );
  return data.map((row: Row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    image: row.image ?? null,
    shortDescription: row.short_description,
    isPublished: row.is_published,
    createdAt: row.created_at,
  }));
}

export async function listCategories(): Promise<Category[]> {
  const { data } = await read("categories", inOrder("categories", "*"));
  return data.map(categoryFromRow);
}

export interface ProjectSummary extends ItemSummary<SizedImage> {
  headline: string;
  title: string;
  groupName: string;
  showOnHome: boolean;
}

export async function listProjects(): Promise<ProjectSummary[]> {
  const { data } = await read(
    "projects",
    inOrder(
      "projects",
      "id, title, headline, group_name, image, show_on_home, is_published, created_at",
      "created_at",
    ),
  );
  return data.map((row: Row) => ({
    id: row.id,
    // Some projects have the same words and differ only in size.
    name: `${row.headline}: ${row.title}`,
    headline: row.headline,
    title: row.title,
    groupName: row.group_name,
    image: row.image,
    showOnHome: row.show_on_home,
    isPublished: row.is_published,
    createdAt: row.created_at,
  }));
}

export interface ClientSummary extends ItemSummary<SizedImage> {
  detail: string | null;
}

export async function listClients(): Promise<ClientSummary[]> {
  const { data } = await read(
    "clients",
    inOrder("clients", "id, name, detail, logo, is_published, created_at", "created_at"),
  );
  return data.map((row: Row) => ({
    id: row.id,
    name: row.name,
    detail: row.detail,
    image: row.logo,
    isPublished: row.is_published,
    createdAt: row.created_at,
  }));
}

export interface FaqSummary extends ItemSummary {
  answer: string;
}

export async function listFaqs(): Promise<FaqSummary[]> {
  const { data } = await read(
    "questions",
    inOrder("faqs", "id, question, answer, is_published, created_at", "created_at"),
  );
  return data.map((row: Row) => ({
    id: row.id,
    name: row.question,
    answer: row.answer,
    image: null,
    isPublished: row.is_published,
    createdAt: row.created_at,
  }));
}

export interface PostSummary extends ItemSummary<SizedImage> {
  slug: string;
  shortDescription: string;
  publishAt: string | null;
  /** Its date has come, or it has none. So it is live as soon as it is no draft. */
  isDue: boolean;
  categoryId: string | null;
  /** It stands large at the top of the blog. */
  isFeatured: boolean;
}

/** What waits or is unfinished first, then the live ones, the newest first. */
export async function listPosts(): Promise<PostSummary[]> {
  const { data } = await read("the blog posts", (client) =>
    client
      .from("blog_posts")
      .select(
        "id, name, slug, short_description, image, category_id, is_featured, is_published, publish_at, created_at",
      )
      .order("publish_at", { ascending: false, nullsFirst: true })
      .order("created_at", { ascending: false }),
  );
  return (data ?? []).map((row: Row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    image: row.image,
    isPublished: row.is_published,
    publishAt: row.publish_at,
    isDue: postState({ isPublished: true, publishAt: row.publish_at }) === "live",
    categoryId: row.category_id,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
  }));
}

/** The groups of the blog, also those without a post. */
export async function listBlogCategories(): Promise<BlogCategory[]> {
  const { data } = await read("the blog categories", inOrder("blog_categories", "*"));
  return (data ?? []).map(blogCategoryFromRow);
}

/** Names for a menu: categories, services or products to choose from. */
export async function listNames(
  table: "categories" | "services" | "products",
): Promise<{ id: string; name: string }[]> {
  return (await read(table, inOrder(table, "id, name"))).data;
}

/** The products of a model form, with what its link to the website needs. */
export async function listProductNames(): Promise<
  { id: string; name: string; slug: string; isPublished: boolean }[]
> {
  const { data } = await read("products", inOrder("products", "id, name, slug, is_published"));
  return data.map((row: Row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    isPublished: row.is_published,
  }));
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
export async function nextOrder(table: Exclude<ItemTable, "blog_posts"> | "categories"): Promise<number> {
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

/** An ID, or the short name of a product or service. The panel links with the ID, because the short name can change. */
const findByName =
  <T>(table: ItemTable, convert: (row: unknown) => T, columns = "*") =>
  async (nameOrId: string): Promise<T | null> => {
    const column = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(nameOrId) ? "id" : "slug";
    const { data } = await read("the item", (client) =>
      client.from(table).select(columns).eq(column, nameOrId).maybeSingle(),
    );
    return data ? convert(data) : null;
  };

/** A model as its product's own page in the panel lists it. */
export interface OwnModel {
  id: string;
  name: string;
  capacity: string | null;
  image: CatalogImage | null;
  isPublished: boolean;
}

/** A product with its models, also the hidden ones, in one trip to the database. */
export const findProductWithModels = findByName(
  "products",
  (row) => {
    const models = (row as { models?: Row[] }).models ?? [];
    return {
      product: productFromRow(row),
      models: models
        .toSorted((one, other) => one.sort_order - other.sort_order)
        .map((model): OwnModel => ({
          id: model.id,
          name: model.name,
          capacity: model.capacity,
          image: model.image ?? null,
          isPublished: model.is_published,
        })),
    };
  },
  "*, models:product_models(id, name, capacity, image:images->0, is_published, sort_order)",
);
export const findService = findByName("services", serviceFromRow);
/** With what it is now, so a page need not look at the clock. */
export const findPost = findByName("blog_posts", (row) => {
  const post = postFromRow(row);
  return { post, state: postState(post) };
});
export const findProject = findIn("projects", projectFromRow);
export const findClient = findIn("clients", clientFromRow);
export const findFaq = findIn("faqs", faqFromRow);
export const findModel = findIn("product_models", modelFromRow);

/** For the form that changes them. Pages that only show the name use getSettings(). Null while the table is empty. */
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

/** A product, a service or a blog post with its words in Google. */
export interface ItemSeo {
  /** The main photo, which is also the picture beside a shared link. */
  image: Pick<CatalogImage, "src" | "alt"> | null;
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  title: string | null;
  description: string | null;
  isPublished: boolean;
}

const SEO_COLUMNS = "id, slug, name, short_description, seo_title, seo_description, is_published";

export async function listItemSeo(table: "products" | "services" | "blog_posts"): Promise<ItemSeo[]> {
  const { data } = await read(
    table,
    table === "blog_posts"
      ? (client) =>
          client.from(table).select(`${SEO_COLUMNS}, image, share_image, publish_at`).order("publish_at")
      : inOrder(table, `${SEO_COLUMNS}, image:images->0`),
  );
  return (data ?? []).map((row: Record<string, never>) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.short_description,
    title: row.seo_title,
    description: row.seo_description,
    // Only a post can have a picture of its own for shared links.
    image: row.share_image ?? row.image ?? null,
    // A post that waits for its date has no page yet.
    isPublished: postState({ isPublished: row.is_published, publishAt: row.publish_at ?? null }) === "live",
  }));
}

export interface ModelSummary extends ItemSummary {
  capacity: string | null;
  price: string | null;
  productId: string;
  productName: string;
}

/** Every model with the name of its product, in the order visitors see them. */
export async function listModels(): Promise<ModelSummary[]> {
  const { data } = await read(
    "the models",
    inOrder(
      "product_models",
      "id, name, capacity, price, image:images->0, is_published, created_at, product_id, product:products(name)",
    ),
  );
  return (data ?? []).map((row: Row) => ({
    id: row.id,
    name: row.name,
    capacity: row.capacity,
    price: row.price,
    image: row.image ?? null,
    isPublished: row.is_published,
    createdAt: row.created_at,
    productId: row.product_id,
    productName: (row.product as { name: string } | null)?.name ?? "No product",
  }));
}

// ---------------------------------------------------------------- enquiries

export const ENQUIRIES_PER_PAGE = 20;

/**
 * Every word has to appear somewhere in the enquiry. A phone number is found with or without spaces,
 * and with or without +91.
 */
function searchWords(query: string): string[] {
  // Visitors mostly leave +91 out, so it must not be asked for, also while the number is still being typed.
  const digits = query.replace(/^\s*\+\s*91/, "").replace(/\D/g, "");
  if (digits.length >= 4 && /^[+\d\s().-]+$/.test(query)) return [digits.slice(-10)];
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replaceAll("*", "").replace(/[\\%_]/g, "\\$&"))
    .filter(Boolean)
    .slice(0, 6);
}

const ENQUIRY_COLUMNS = "id, kind, name, phone, email, item, capacity, location, status, created_at";

/** The enquiries a view shows, without the order. */
function filtered(client: AdminClient, view: EnquiryView, columns: string, options?: { head: boolean }) {
  const { from, before } = dateRange(view);
  let request = client.from("enquiries").select(columns, options && { count: "exact", ...options });
  for (const word of searchWords(view.query)) request = request.ilike("search_text", `%${word}%`);
  if (from) request = request.gte("created_at", from);
  if (before) request = request.lt("created_at", before);
  return request;
}

/** The rows of a view from one place to another, in its order. */
async function enquiryRows(
  client: AdminClient,
  view: EnquiryView,
  columns: string,
  from: number,
  to: number,
) {
  const rows = (hasFollowUps: boolean) => {
    let request = filtered(client, view, hasFollowUps ? `${columns}, follow_up_at` : columns);
    if (view.status) request = request.eq("status", view.status);
    if (view.sort === "due" && hasFollowUps) request = request.order("follow_up_at", { nullsFirst: false });
    if (view.sort === "name") request = request.order("name");
    // The id decides between two of the same moment, so no enquiry is left out between two pages.
    return request
      .order("created_at", { ascending: view.sort === "oldest" })
      .order("id")
      .range(from, to);
  };
  const answer = await rows(true);
  return NOT_THERE_YET.includes(answer.error?.code ?? "") ? rows(false) : answer;
}

/** Holds only the columns that were asked for. */
const enquiryFromRow = (row: Row) =>
  ({ ...row, followUpAt: row.follow_up_at ?? null, createdAt: row.created_at }) as unknown as Enquiry;

/** One page of enquiries. */
export async function listEnquiries(
  view: EnquiryView,
): Promise<{ items: EnquirySummary[]; hasFollowUps: boolean; readAt: number }> {
  const first = (view.page - 1) * ENQUIRIES_PER_PAGE;
  const { data } = await read("enquiries", (client) =>
    enquiryRows(client, view, ENQUIRY_COLUMNS, first, first + ENQUIRIES_PER_PAGE - 1),
  );
  const rows: Row[] = data ?? [];
  return {
    items: rows.map(enquiryFromRow),
    hasFollowUps: rows.length === 0 || "follow_up_at" in rows[0],
    readAt: Date.now(),
  };
}

/** How many there are of each status, within the search and the dates. Only numbers travel, no rows. */
export async function countEnquiries(view: EnquiryView): Promise<Record<EnquiryStatus, number>> {
  const counts = await Promise.all(
    ENQUIRY_STATUSES.map(async (status) => {
      const { count } = await read("the number of enquiries", (client) =>
        filtered(client, view, "id", { head: true }).eq("status", status),
      );
      return [status, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts) as Record<EnquiryStatus, number>;
}

/** What one trip to the database may bring. */
const ROWS_PER_TRIP = 1000;
/** More than the owner will ever have, and a stop for a mistake. */
const MOST_ROWS = 50_000;

/** Everything a view shows, on all its pages, for the file. */
export async function allEnquiries(view: EnquiryView): Promise<Omit<Enquiry, "followUpNote">[]> {
  const found: Omit<Enquiry, "followUpNote">[] = [];
  while (found.length < MOST_ROWS) {
    const { data } = await read("enquiries", (client) =>
      enquiryRows(
        client,
        view,
        `${ENQUIRY_COLUMNS}, company, message`,
        found.length,
        found.length + ROWS_PER_TRIP - 1,
      ),
    );
    found.push(...(data ?? []).map(enquiryFromRow));
    if ((data ?? []).length < ROWS_PER_TRIP) break;
  }
  return found;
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

/** The menu must keep working when this fails. */
export async function newEnquiriesOf(client: AdminClient): Promise<number> {
  const { count, error } = await client
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");
  if (error) console.error(`[admin] New enquiries could not be counted: ${error.message}`);
  return count ?? 0;
}

/** For the number in the menu and on the "New" tab, read once. */
export const countNewEnquiries = cache(async () => newEnquiriesOf((await requireLogin()).client));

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
  /** The last four are missing until the newest version of the database function is in place. */
  models?: Shown;
  faqs?: Shown;
  /** "visible" are the posts visitors can read now. */
  posts?: Shown;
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
