import { expect, type APIRequestContext, type Browser, type Locator, type Page } from "@playwright/test";

/** The website connected to the stand-in database, and what tests need to prepare it. */
export const SITE = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";

type Row = Record<string, unknown>;
export interface Write {
  method: string;
  table: string;
  search: string;
  body: Row;
}

/** Changes the stand-ins, see "state" in stub-services.mjs. */
export const setStub = (request: APIRequestContext, data: object) => request.post(CONTROL, { data });
export const readStub = async (request: APIRequestContext) => (await request.get(CONTROL)).json();
export const readRows = async (request: APIRequestContext): Promise<Record<string, Row[]>> =>
  (await (await request.get(`${CONTROL}?rows=all`)).json()).tables;

/** Rows of a test's own. The number makes the id, the name and the place in the list. */
const id = (table: string, number: number) =>
  `00000000-0000-4000-8000-${table}${String(number).padStart(12 - table.length, "0")}`;
export const PICTURE = {
  src: "/images/projects/pool-filter-valves.webp",
  alt: "Pool filter",
  width: 885,
  height: 590,
};
const listed = (number: number) => ({
  sort_order: number * 10,
  is_published: true,
  created_at: new Date(Date.UTC(2026, 9, 1) + number * 60_000).toISOString(),
});
export const productRow = (number: number, values: Row = {}): Row => ({
  id: id("aa", number),
  slug: `test-product-${number}`,
  name: `Test Product ${number}`,
  category_id: null,
  service_id: null,
  short_description: `The short text of product ${number}.`,
  description: "",
  images: [PICTURE],
  capacity_label: null,
  capacity_min_lph: null,
  capacity_max_lph: null,
  capacity_options: [],
  features: [],
  specifications: [],
  applications: [],
  faqs: [],
  seo_title: null,
  seo_description: null,
  ...listed(number),
  ...values,
});
export const modelRow = (number: number, values: Row = {}): Row => ({
  id: id("bb", number),
  product_id: id("aa", 1),
  name: `Test Model ${number}`,
  short_description: "",
  capacity: null,
  price: null,
  images: [],
  specifications: [],
  features: [],
  ...listed(number),
  ...values,
});
export const serviceRow = (number: number, values: Row = {}): Row => ({
  id: id("cc", number),
  slug: `test-service-${number}`,
  name: `Test Service ${number}`,
  short_description: `The short text of service ${number}.`,
  description: "",
  images: [PICTURE],
  includes: [],
  suited_for: [],
  seo_title: null,
  seo_description: null,
  ...listed(number),
  ...values,
});
export const projectRow = (number: number, values: Row = {}): Row => ({
  id: id("dd", number),
  headline: `${number}00 LPH`,
  title: `Test Project ${number}`,
  group_name: "Test group",
  product_id: null,
  image: PICTURE,
  focus: "50% 50%",
  show_on_home: true,
  ...listed(number),
  ...values,
});
export const clientRow = (number: number, values: Row = {}): Row => ({
  id: id("ee", number),
  name: `Test Client ${number}`,
  detail: null,
  logo: PICTURE,
  ...listed(number),
  ...values,
});
export const faqRow = (number: number, values: Row = {}): Row => ({
  id: id("ff", number),
  question: `Test question ${number}?`,
  answer: `The answer to question ${number}.`,
  link_label: null,
  link_href: null,
  ...listed(number),
  ...values,
});
/** Live since a day in October 2026. The higher number is the newer one. */
export const postRow = (number: number, values: Row = {}): Row => {
  const { is_published, created_at } = listed(number);
  return {
    id: id("ab", number),
    slug: `test-post-${number}`,
    name: `Test Post ${number}`,
    short_description: `The summary of post ${number}.`,
    body: "The first paragraph.",
    image: PICTURE,
    seo_title: null,
    seo_description: null,
    category_id: null,
    author: null,
    takeaways: [],
    faqs: [],
    related_product_ids: [],
    related_service_ids: [],
    related_post_ids: [],
    share_image: null,
    canonical_url: null,
    is_featured: false,
    is_published,
    publish_at: created_at,
    created_at,
    updated_at: created_at,
    ...values,
  };
};
export const blogCategoryRow = (number: number, values: Row = {}): Row => ({
  id: id("ac", number),
  slug: `test-category-${number}`,
  name: `Test Category ${number}`,
  description: "",
  sort_order: number * 10,
  ...values,
});
export const settingsRow = (values: Row = {}): Row => ({
  id: true,
  company_name: "Database Water Company",
  email: "hello@example.com",
  phone: "+919800000001",
  phone_secondary: null,
  whatsapp_number: "+919800000002",
  whatsapp_message: "Hello",
  address_street: "1 Test Road",
  address_city: "Testnagar",
  address_region: "Gujarat",
  address_postal_code: "382421",
  hours: { Monday: { opens: "10:00", closes: "17:00" } },
  areas_served: ["Testnagar"],
  facebook_url: null,
  instagram_url: null,
  map_embed_url: null,
  inquiry_emails: [],
  hidden_menus: [],
  logo: null,
  logo_on_dark: null,
  ...values,
});
export const many = (count: number, row: (number: number) => Row) =>
  Array.from({ length: count }, (_, index) => row(index + 1));

export async function signIn(page: Page) {
  await page.goto(`${SITE}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
}

/** The website keeps what it has read until something is saved in the panel. This saves without a change. */
export async function readAgain(page: Page) {
  await page.goto(`${SITE}/sgtadmin/clients`);
  if (new URL(page.url()).pathname.endsWith("/login")) {
    await signIn(page);
    await page.goto(`${SITE}/sgtadmin/clients`);
  }
  await page.getByRole("switch").first().click();
  await expect(page.getByText(/is now (hidden|on the website)/)).toBeVisible();
}

/** Puts these rows in the stand-in database, and on the website. Tables not named keep the usual rows. */
export async function fillWebsite(page: Page, rows: Record<string, Row[]>, categories: Row[] = []) {
  await setStub(page.request, { rows: "first" });
  await setStub(page.request, { rows, categories, keepsChanges: false });
  await readAgain(page);
}

/** For test.afterEach: the usual rows again, also after a test that failed half way. */
export async function emptyHands(page: Page) {
  await setStub(page.request, {
    rows: "first",
    categories: [],
    brokenTable: "",
    databaseFails: false,
    emailFails: false,
    isFull: false,
    keepsChanges: false,
  });
  await readAgain(page);
}

let visitors = 0;
/** The website counts the messages of each internet address. An address of its own keeps a test free of the others. */
const ownAddress = () => {
  visitors += 1;
  return { "x-visitor-ip": `test-visitor-${process.pid}-${visitors}` };
};

export const useOwnAddress = (page: Page) => page.setExtraHTTPHeaders(ownAddress());

/** A visitor: another browser without the login, with an internet address of its own. */
export async function newVisitor(browser: Browser, options: { width?: number; height?: number } = {}) {
  const context = await browser.newContext({
    baseURL: SITE,
    viewport: { width: options.width ?? 1280, height: options.height ?? 800 },
    extraHTTPHeaders: ownAddress(),
  });
  return context.newPage();
}

/** The website ignores forms sent sooner than a person could type. Moves the clock of the page on instead of waiting. */
export const takeTimeToType = (page: Page) =>
  page.evaluate(() => {
    const now = performance.now.bind(performance);
    performance.now = () => now() + 5000;
  });

/** Long forms start with their sections closed, except the first ones. */
export async function openSections(page: Page) {
  const closed = page.locator("form details:not([open])");
  await expect(page.locator("form fieldset").first()).toBeEnabled();
  for (let left = await closed.count(); left > 0; left--) await closed.locator("> summary").first().click();
  await expect(closed).toHaveCount(0);
}

/** The addresses these links lead to, each one once. */
export const addressesOf = async (links: Locator) =>
  [...new Set(await links.evaluateAll((all) => all.map((link) => link.getAttribute("href") ?? "")))].sort();
