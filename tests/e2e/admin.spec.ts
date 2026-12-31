import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Locator, type Page } from "@playwright/test";
import { findProblems } from "../support/phone-problems";
import { takeTimeToType, useOwnAddress } from "../support/website";

/** The site connected to the stand-in database, which holds one published product. */
const SITE = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
const PRODUCT = "Database Only Product";
const ID = "00000000-0000-4000-8000-0000000000";
const EDIT = `/sgtadmin/products/${ID}aa`;
const ENQUIRY = "/sgtadmin/enquiries/00000000-0000-4000-8000-000000000101";
const SCREENS = [
  "/sgtadmin",
  "/sgtadmin/products",
  "/sgtadmin/products/new",
  EDIT,
  "/sgtadmin/models",
  "/sgtadmin/models/new",
  `/sgtadmin/models/${ID}b4`,
  "/sgtadmin/services",
  "/sgtadmin/services/new",
  "/sgtadmin/categories",
  "/sgtadmin/enquiries",
  "/sgtadmin/enquiries?q=nobody",
  ENQUIRY,
  "/sgtadmin/projects",
  "/sgtadmin/projects/new",
  `/sgtadmin/projects/${ID}b1`,
  "/sgtadmin/clients",
  `/sgtadmin/clients/${ID}b2`,
  "/sgtadmin/blog",
  "/sgtadmin/blog/new",
  `/sgtadmin/blog/${ID}c1`,
  "/sgtadmin/blog/categories",
  "/sgtadmin/faqs",
  `/sgtadmin/faqs/${ID}b3`,
  "/sgtadmin/settings",
  "/sgtadmin/seo",
  `/sgtadmin/seo?part=products&edit=${ID}aa`,
  "/sgtadmin/seo?part=website",
  "/sgtadmin/profile",
];

async function signIn(page: Page) {
  await page.goto(`${SITE}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
}

/** Long forms start with their sections closed, except the first ones. */
async function openSections(page: Page) {
  await expect(page.locator("form fieldset").first()).toBeEnabled();
  for (let left = await page.locator("form details:not([open])").count(); left > 0; left--) {
    await page.locator("form details:not([open]) > summary").first().click();
  }
  await expect(page.locator("form details:not([open])")).toHaveCount(0);
}

/** The next answer of the panel to something that is saved comes later, as on a slow line. */
const answerLate = (page: Page, ms: number) =>
  page.route("**/sgtadmin/**", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const response = await route.fetch();
    await new Promise((done) => setTimeout(done, ms));
    await route.fulfill({ response });
  });

/** Some tests bring their own rows. The usual ones come back also when a test fails half way. */
test.afterEach(({ request }) =>
  request.post(CONTROL, { data: { rows: "first", categories: [], brokenTable: "", loginFails: false } }),
);

/** The usual product with a few things changed. */
async function likeTheProduct(request: APIRequestContext, changes: object[]) {
  const { tables } = await (await request.get(`${CONTROL}?rows=products`)).json();
  return changes.map((change) => ({ ...tables.products[0], ...change }));
}

const forgetWrites = (request: APIRequestContext) => request.post(CONTROL, { data: { writes: [] } });
const readWrites = async (request: APIRequestContext) =>
  (await (await request.get(CONTROL)).json()).writes as { method: string; table: string; body: unknown }[];

test("every admin screen works on phones and tablets and is accessible", async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signIn(page);
  for (const path of SCREENS) {
    await page.setViewportSize({ width: 390, height: 740 });
    await page.goto(`${SITE}${path}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((violation) => `${path}: ${violation.id}`)).toEqual([]);
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await findProblems(page), `${path} at ${width}px`).toEqual([]);
    }
    if ((await page.locator("form details:not([open])").count()) > 0) {
      await openSections(page);
      const opened = await new AxeBuilder({ page }).analyze();
      expect(opened.violations.map((violation) => `${path} open: ${violation.id}`)).toEqual([]);
      for (const width of [320, 390, 768]) {
        await page.setViewportSize({ width, height: 740 });
        expect(await findProblems(page), `${path} open at ${width}px`).toEqual([]);
      }
    }
  }
});

test("the switch hides a product at once and Undo shows it again", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products`);
  await forgetWrites(request);
  await page.getByRole("switch", { name: `Show ${PRODUCT} on the website` }).click();
  await expect(page.getByText(`${PRODUCT} is now hidden.`)).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText(`${PRODUCT} is now on the website.`)).toBeVisible();
  expect((await readWrites(request)).map((write) => write.body)).toEqual([
    { is_published: false },
    { is_published: true },
  ]);
});

test("a list is searched, narrowed and sorted, and stays so after editing", async ({ page, request }) => {
  const names = ["Alpha plant", "Beta plant", "Gamma filter"];
  const products = await likeTheProduct(
    request,
    names.map((name, index) => ({
      id: `00000000-0000-4000-8000-0000000003${index}0`,
      slug: name.toLowerCase().replace(" ", "-"),
      name,
      sort_order: 10 - index,
      is_published: index !== 1,
      created_at: `2026-12-0${index + 1}T08:00:00.000Z`,
    })),
  );
  await request.post(CONTROL, { data: { rows: { products } } });
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products`);
  const rows = page.getByRole("main").getByRole("heading", { level: 2 });
  const show = page.getByRole("group", { name: "Show products" });
  await expect(rows).toHaveText(["Gamma filter", "Beta plant", "Alpha plant"]);
  await expect(show.getByRole("button")).toHaveText(["All (3)", "On website (2)", "Hidden (1)"]);
  await page.getByLabel("Search products").fill("plant");
  await expect(rows).toHaveText(["Beta plant", "Alpha plant"]);
  await expect(show.getByRole("button")).toHaveText(["All (2)", "On website (1)", "Hidden (1)"]);
  await page.getByLabel("Sort products").selectOption("Name, A to Z");
  await expect(rows).toHaveText(["Alpha plant", "Beta plant"]);
  await show.getByRole("button", { name: "Hidden" }).click();
  await expect(rows).toHaveText(["Beta plant"]);

  await page.getByRole("link", { name: "Edit Beta plant" }).click();
  await page.getByRole("link", { name: "All products" }).click();
  await expect(rows).toHaveText(["Beta plant"]);
  await expect(page.getByLabel("Search products")).toHaveValue("plant");
  await expect(show.getByRole("button", { name: "Hidden" })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Search products").fill("nothing like this");
  await page.getByRole("button", { name: "Show all products" }).click();
  await expect(rows).toHaveCount(3);
});

test("the order is changed by dragging and with the arrows, and Cancel changes nothing", async ({
  page,
  request,
}) => {
  const ids = [1, 2, 3].map((number) => `00000000-0000-4000-8000-0000000004${number}0`);
  const faqs = ids.map((id, index) => ({
    id,
    question: `Question ${index + 1}?`,
    answer: "Yes.",
    link_label: null,
    link_href: null,
    sort_order: index + 1,
    is_published: true,
    created_at: "2026-12-01T08:00:00.000Z",
  }));
  await request.post(CONTROL, { data: { rows: { faqs } } });
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/faqs`);
  await forgetWrites(request);
  const items = page.getByRole("main").getByRole("listitem");
  const start = () => page.getByRole("button", { name: "Change order" }).click();
  const drag = async (from: number, to: number) => {
    const handle = (await items.nth(from).getByTitle("Drag to move").boundingBox())!;
    const target = (await items.nth(to).boundingBox())!;
    await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
    await page.mouse.down();
    await page.mouse.move(handle.x + handle.width / 2, target.y + target.height / 2 + 5, { steps: 8 });
    await page.mouse.up();
  };
  await start();
  await drag(0, 2);
  await expect(items).toContainText(["Question 2?", "Question 3?", "Question 1?"]);
  await page.getByRole("button", { name: "Cancel" }).click();
  const names = page.getByRole("main").getByRole("heading", { level: 2 });
  await expect(names).toHaveText(["Question 1?", "Question 2?", "Question 3?"]);
  expect(await readWrites(request)).toEqual([]);

  await start();
  await drag(0, 2);
  const up = page.getByRole("button", { name: "Move Question 1? up" });
  await up.press("Enter");
  await expect(up).toBeFocused();
  await expect(page.getByText("Question 1? is now number 2 of 3.")).toBeAttached();
  expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);
  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByText("The new order is saved.")).toBeVisible();
  expect(JSON.stringify(await readWrites(request))).toContain(
    JSON.stringify([ids[1], ids[0], ids[2]]).slice(1, -1),
  );
});

test("photos: dropped or chosen, refused with a reason, and never left behind", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/projects/new`);
  await expect(page.getByRole("button", { name: "Add a photo" })).toBeEnabled();
  const input = page.locator('input[type="file"]');
  await input.setInputFiles("package.json");
  await expect(page.getByText(/^package\.json cannot be used\. Choose a JPEG, PNG/)).toBeVisible();

  // Dropped from a folder of the computer, on a slow line: how far it is stands beside the photo.
  await page.route("**/sgtadmin/uploads", async (route) => {
    await new Promise((done) => setTimeout(done, 700));
    await route.continue();
  });
  const photo = readFileSync("public/images/projects/pool-filter-valves.webp").toString("base64");
  const files = await page.evaluateHandle(async (data) => {
    const transfer = new DataTransfer();
    const bytes = await (await fetch(`data:image/webp;base64,${data}`).catch(() => null))?.arrayBuffer();
    const binary = bytes ?? Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0)).buffer;
    transfer.items.add(new File([binary], "dropped.webp", { type: "image/webp" }));
    return transfer;
  }, photo);
  await page.getByRole("button", { name: "Add a photo" }).dispatchEvent("drop", { dataTransfer: files });
  await expect(page.getByRole("progressbar", { name: "Adding dropped.webp" })).toBeVisible();
  // Saving waits for the photo.
  await expect(page.getByRole("button", { name: "Adding photo..." })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Replace photo", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Live Preview" }).locator("img")).toBeVisible();

  // Left without saving: the file is taken out of the storage again.
  await page.getByRole("link", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Leave without saving" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Our Work" })).toBeVisible();
  await expect.poll(async () => (await readWrites(request)).map(({ table }) => table)).toEqual(["photos"]);
});

test("the main photo of a service is the one on its homepage card", async ({ page, request }) => {
  const [first, second] = ["ro-100-lph", "ro-50-lph-cooler-80-litre"].map((name) => ({
    src: `/images/projects/${name}.webp`,
    alt: name,
  }));
  const service = {
    id: `${ID}c1`,
    slug: "two-photos",
    name: "Service with two photos",
    short_description: "A service for the test.",
    description: "A service for the test.",
    images: [first, second],
    includes: ["Testing"],
    suited_for: ["Homes"],
    seo_title: null,
    seo_description: null,
    sort_order: 1,
    is_published: true,
    created_at: "2026-12-01T08:00:00.000Z",
  };
  await request.post(CONTROL, { data: { rows: { services: [service] } } });
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/services/${service.id}`);
  const preview = page.getByRole("region", { name: "Live Preview" }).locator("img");
  const isShown = (name: string) => expect(preview).toHaveAttribute("src", new RegExp(`${name}\\.webp`));
  await isShown("ro-100-lph");
  await page.getByText("Photos", { exact: true }).click();
  await expect(page.getByText("Main photo", { exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "Move photo 2 up" }).click();
  await isShown("ro-50-lph-cooler-80-litre");
});

test("a short address leads to the item, and an item that is gone says so", async ({ page }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products/database-only-product`);
  await expect(page.getByRole("heading", { level: 1, name: PRODUCT })).toBeVisible();
  await expect(page).toHaveURL(`${SITE}${EDIT}`);
  for (const path of ["products/nonsense", "services/nonsense", `faqs/${ID}ff`, `enquiries/${ID}ff`]) {
    await page.goto(`${SITE}/sgtadmin/${path}`);
    await expect(page.getByRole("heading", { level: 1, name: "This item no longer exists" })).toBeVisible();
  }
});

test("the dashboard shows enquiries, recent changes and no warnings", async ({ page }) => {
  await signIn(page);
  await expect(page).toHaveTitle("Dashboard | SGT Admin");
  await expect(page.getByRole("link", { name: "SGT Admin, go to the dashboard" })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByText("An overview of your website and customer enquiries.")).toBeVisible();
  await expect(main.getByRole("link", { name: "View Website" })).toHaveAttribute("href", "/");
  await expect(main.getByRole("link", { name: "New Enquiries 1 Latest 23 Nov" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Monthly Enquiries 7 16 last month" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Published Products 1 None hidden" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Published Services 0 None yet" })).toBeVisible();
  for (const [name, path] of [
    ["Add Product", "/products/new"],
    ["Add Service", "/services/new"],
    ["Add Work Photo", "/projects/new"],
    ["View Enquiries", "/enquiries"],
    ["View all new enquiries", "/enquiries?status=new"],
    [`${PRODUCT} 22 requests`, `/enquiries?q=${encodeURIComponent(PRODUCT)}`],
    ["Blog 2 not live yet, 1 on website", "/blog"],
    ["FAQs 1 hidden, 1 on website", "/faqs"],
  ])
    await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("href", `/sgtadmin${path}`);
  await expect(main.getByText(/^7 enquiries in total\. Busiest day: .+, with 5\.$/)).toBeVisible();
  await expect(main.getByRole("table", { name: "Enquiries on each day" }).getByRole("row")).toHaveCount(31);
  await expect(main.getByRole("link", { name: "Call Visitor 01, +91 98765 43200" })).toHaveAttribute(
    "href",
    "tel:+919876543200",
  );
  await expect(main.getByText("About Words in Google changed")).toBeVisible();
  await expect(main.getByText(/attention/i)).toHaveCount(0);
  await main.getByText("Help: short steps for everyday tasks").click();
  await expect(main.getByText("Press the switch beside the item.")).toBeVisible();
  // The whole row opens the enquiry, also a press on the date under the name.
  const name = main.getByRole("link", { name: "Open the enquiry from Visitor 01" });
  await name.scrollIntoViewIfNeeded();
  const box = (await name.boundingBox())!;
  await page.mouse.click(box.x + 10, box.y + box.height + 30);
  await expect(page).toHaveURL(`${SITE}${ENQUIRY}`);
});

test("a waiting person is marked as contacted on the dashboard, and Undo puts them back", async ({
  page,
  request,
}) => {
  await signIn(page);
  await forgetWrites(request);
  await page.getByRole("button", { name: "Mark as Contacted: Visitor 01" }).click();
  await expect(page.getByText("Visitor 01 is marked as contacted.")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Visitor 01 is waiting for an answer again.")).toBeVisible();
  expect(await readWrites(request)).toMatchObject([
    { table: "enquiries", body: { status: "contacted" } },
    { table: "enquiries", body: { status: "new" } },
  ]);
});

test("the menu can be made small, and stays so", async ({ page }) => {
  await signIn(page);
  const side = page.getByRole("navigation", { name: "Admin" });
  const products = side.getByRole("link", { name: "Products", exact: true });
  const wide = (await products.boundingBox())!.width;
  await page.getByRole("button", { name: "Make the menu small" }).click();
  await expect.poll(async () => (await products.boundingBox())!.width).toBeLessThan(wide / 2);
  // Without the arrows, Product Range always shows. Every page keeps its name for a screen reader.
  await expect(side.getByRole("link", { name: "Product Range" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Open the menu" })).toBeVisible();
  expect((await products.boundingBox())!.width).toBeLessThan(wide / 2);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((violation) => violation.id)).toEqual([]);
  // The name and email address of the account stand beside its letter.
  const tip = page.locator("header span[aria-hidden]").filter({ hasText: "admin@example.com" });
  await page.getByRole("banner").getByRole("link", { name: "Admin Profile" }).hover();
  await expect(tip).toBeVisible();
  await page.getByRole("button", { name: "Open the menu" }).click();
  await expect.poll(async () => (await products.boundingBox())!.width).toBe(wide);
  await page.getByRole("banner").getByRole("link", { name: "Admin Profile" }).hover();
  await expect(tip).toBeVisible();
});

test("the sizes of the side menu, wide and small", async ({ page }) => {
  await signIn(page);
  await page.setViewportSize({ width: 1366, height: 900 });
  const header = page.getByRole("banner");
  const side = page.getByRole("navigation", { name: "Admin" });
  const width = async () => (await header.boundingBox())!.width;
  expect(await width()).toBeGreaterThanOrEqual(250);
  expect(await width()).toBeLessThanOrEqual(260);
  expect((await side.getByRole("link", { name: "Our Work" }).boundingBox())!.height).toBe(44);
  const icon = side.getByRole("link", { name: "Our Work" }).locator("svg");
  expect(await icon.boundingBox()).toMatchObject({ width: 20, height: 20 });
  const heading = side.getByText("Catalogue");
  await expect(heading).toHaveCSS("text-transform", "uppercase");
  await expect(heading).toHaveCSS("font-size", "12px");
  await expect(heading).toHaveCSS("letter-spacing", "0.8px");

  // The menu leaves the page enough room: on a small computer the search and its menus stay in one line.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(`${SITE}/sgtadmin/enquiries`);
  const main = page.getByRole("main");
  const top = async (box: Locator) => (await box.boundingBox())!.y;
  const search = await top(main.getByPlaceholder("Name, phone or product"));
  for (const name of ["Received", "Sort enquiries"])
    expect(await top(main.getByRole("combobox", { name })), name).toBeCloseTo(search, 0);

  await page.getByRole("button", { name: "Make the menu small" }).click();
  await expect.poll(width).toBe(72);
});

test("the number of new enquiries follows every change, and is gone at zero", async ({ page, request }) => {
  await request.post(CONTROL, { data: { keepsChanges: true } });
  try {
    await signIn(page);
    const link = page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: /^Enquiries/ });
    await expect(link).toHaveText(/^Enquiries1 new$/);
    await page.goto(`${SITE}/sgtadmin/enquiries?status=new`);
    await page
      .getByRole("main")
      .getByRole("combobox", { name: /status/i })
      .first()
      .selectOption("contacted");
    await expect(link).toHaveText(/^Enquiries$/);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(link).toHaveText(/^Enquiries1 new$/);
  } finally {
    await request.post(CONTROL, { data: { keepsChanges: false } });
  }
});

test("an old number in the menu is read again on its own, without its page", async ({ page, request }) => {
  await request.post(CONTROL, { data: { keepsChanges: true } });
  try {
    await signIn(page);
    const menu = page.getByRole("navigation", { name: "Admin" });
    const enquiries = menu.getByRole("link", { name: /^Enquiries/ });
    await expect(enquiries).toHaveText(/^Enquiries1 new$/);
    // The enquiry is answered in another window.
    const other = await page.context().newPage();
    await other.goto(`${SITE}/sgtadmin/enquiries?status=new`);
    await other
      .getByRole("main")
      .getByRole("combobox", { name: /status/i })
      .first()
      .selectOption("contacted");
    await expect(other.getByRole("navigation", { name: "Admin" }).getByText(/^\d+ new$/)).toHaveCount(0);
    await other.close();
    await page.bringToFront();
    let asked: string[] = [];
    page.on("request", (sent) => {
      const { pathname } = new URL(sent.url());
      if (/^\/sgtadmin(\/(enquiries|products))?$/.test(pathname)) asked.push(`${sent.method()} ${pathname}`);
    });
    // Within the minute the number stays as it is; after it the number changes with the next page.
    await menu.getByRole("link", { name: "FAQs" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "FAQs" })).toBeVisible();
    await expect(enquiries).toHaveText(/^Enquiries1 new$/);
    await page.waitForLoadState("networkidle");
    asked = [];
    await page.evaluate(() => {
      const now = Date.now.bind(Date);
      Date.now = () => now() + 61_000;
    });
    await menu.getByRole("link", { name: "Clients" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Clients" })).toBeVisible();
    await expect(enquiries).toHaveText(/^Enquiries$/);
    await page.waitForLoadState("networkidle");
    // The pages that were loaded ahead are still there: none of them was asked for again.
    expect(asked).toEqual([]);
  } finally {
    await request.post(CONTROL, { data: { keepsChanges: false } });
  }
});

test("the menu has every page, also on a phone", async ({ page }) => {
  await signIn(page);
  const pages = [
    "Dashboard",
    "Enquiries",
    "Products",
    "Product Range",
    "Categories",
    "Services",
    "Blog",
    "Our Work",
    "Clients",
    "FAQs",
    "Website Settings",
    "SEO Settings",
  ];
  const side = page.getByRole("navigation", { name: "Admin" });
  // Product Range stays folded away until the arrow beside Products is pressed.
  await expect(side.getByRole("link", { name: "Product Range" })).toHaveCount(0);
  await side.getByRole("button", { name: "Show Product Range" }).click();
  await expect(side.getByRole("link")).toHaveText(pages.map((name) => new RegExp(`^${name}`)));
  await expect(side.getByRole("link", { name: "Enquiries 1 new" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Admin Profile" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 740 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  for (const name of [...pages, "Admin Profile"])
    await expect(menu.getByRole("link", { name })).toBeInViewport();
  await menu.getByRole("link", { name: "FAQs" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "FAQs" })).toBeVisible();
  await expect(menu).toBeHidden();
  // The open menu leaves no step of its own behind.
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  await expect(menu).toBeHidden();
});

test("the menu of a phone closes with Back, Escape, its button and a press beside it", async ({ page }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/services`);
  await page.setViewportSize({ width: 390, height: 740 });
  const button = page.getByRole("button", { name: "Menu", exact: true });
  const menu = page.getByRole("dialog", { name: "Menu" });
  const ways = {
    back: () => page.goBack(),
    escape: () => page.keyboard.press("Escape"),
    button: () => menu.getByRole("button", { name: "Close menu" }).click(),
    beside: () => page.mouse.click(195, 20),
  };
  for (const [way, close] of Object.entries(ways)) {
    await button.click();
    await expect(menu, way).toBeVisible();
    await close();
    await expect(menu, way).toBeHidden();
    await expect(button, way).toBeFocused();
    await expect(page, way).toHaveURL(/\/sgtadmin\/services$/);
  }
  // All of them gave their step back, so one step leads to the page before.
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
});

test("the side menu fits a low window and nothing overlaps", async ({ page }) => {
  await signIn(page);
  await page.setViewportSize({ width: 1280, height: 620 });
  const side = page.getByRole("navigation", { name: "Admin" });
  const fits = () => side.evaluate((nav) => nav.scrollHeight <= nav.clientHeight);
  const pinned = ["View Website", "Admin Profile"].map((name) =>
    page.getByRole("banner").getByRole("link", { name }),
  );
  await side.getByRole("button", { name: "Show Product Range" }).click();
  const brand = (await page.getByRole("link", { name: "SGT Admin, go to the dashboard" }).boundingBox())!;
  const first = (await side.getByRole("link", { name: "Dashboard" }).boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(brand.y + brand.height);
  // With Product Range unfolded, at every step of the row height.
  for (const height of [620, 672, 752, 768, 832, 1080]) {
    await page.setViewportSize({ width: 1280, height });
    await expect.poll(fits, `${height}px`).toBe(true);
    for (const part of [...pinned, page.getByRole("button", { name: "Sign out" })])
      await expect(part, `${height}px`).toBeInViewport({ ratio: 1 });
  }
  // Lower still: only the list scrolls, "View Website", the name and "Sign out" stay in place.
  await page.setViewportSize({ width: 1280, height: 480 });
  expect(await fits()).toBe(false);
  for (const part of [...pinned, page.getByRole("button", { name: "Sign out" })])
    await expect(part).toBeInViewport({ ratio: 1 });
});

test("fields have one edge when they are used", async ({ page }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products/new`);
  await openSections(page);
  for (const css of ["input[name=name]", "textarea[name=shortDescription]", "select[name=categoryId]"]) {
    const field = page.locator(css);
    // A form is locked until the page is ready, and a locked field cannot take the focus.
    await expect(field).toBeEnabled();
    await field.focus();
    await expect(field).toHaveCSS("outline-width", "2px");
    await expect(field).toHaveCSS("outline-color", "rgb(10, 86, 164)");
    await expect(field).toHaveCSS("outline-offset", "-2px");
    await expect(field).toHaveCSS("border-radius", "6px");
    await expect(field).toHaveCSS("box-shadow", "none");
  }
});

test("a line shows that the next page is loading", async ({ page }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products`);
  await page.waitForLoadState("networkidle");
  const line = page.locator(".page-progress");
  await expect(line).toBeHidden();
  await page.route("**/*", async (route) => {
    if (route.request().headers().rsc) await new Promise((done) => setTimeout(done, 1200));
    await route.continue();
  });
  await page.getByRole("link", { name: `Edit ${PRODUCT}` }).click();
  await expect(line).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: PRODUCT })).toBeVisible();
  await expect(line).toBeHidden();
});

test("enquiries: pages, filters with numbers, search while typing, dates and order", async ({ page }) => {
  await signIn(page);
  const main = page.getByRole("main");
  const names = main.getByRole("table", { name: "Enquiries" }).getByRole("heading", { level: 2 });
  const tabs = main.getByRole("group", { name: "Show enquiries" });
  await page.goto(`${SITE}/sgtadmin/enquiries`);
  await expect(main.getByText("1 to 20 of 23")).toBeVisible();
  await main.getByRole("button", { name: "Next" }).click();
  await expect(main.getByText("21 to 23 of 23")).toBeVisible();
  await tabs.getByRole("button", { name: "New (1)" }).click();
  await expect(names).toHaveText(["Visitor 01"]);
  await expect(page).toHaveURL(`${SITE}/sgtadmin/enquiries?status=new`);
  await tabs.getByRole("button", { name: "All (23)" }).click();
  await expect(main.getByText("1 to 20 of 23")).toBeVisible();

  // Without pressing Enter. The numbers on the filters follow the search.
  const search = main.getByLabel("Search enquiries");
  await search.fill("98765 43207");
  await expect(names).toHaveText(["Visitor 08"]);
  await expect(tabs.getByRole("button", { name: "All (1)" })).toBeVisible();
  await search.fill("nobody");
  await expect(main.getByText('No enquiry matches "nobody".')).toBeVisible();
  await main.getByRole("button", { name: "Show all enquiries" }).click();
  await expect(main.getByText("1 to 20 of 23")).toBeVisible();
  await expect(search).toHaveValue("");

  // One day in India, which starts five and a half hours before the day in London.
  await main.getByLabel("Received").selectOption("Choose dates");
  await main.getByLabel("From", { exact: true }).fill("2026-11-23");
  await main.getByLabel("To", { exact: true }).fill("2026-11-23");
  await expect(names).toHaveText([1, 2, 3, 4, 5, 6].map((number) => `Visitor 0${number}`));
  await main.getByLabel("Sort enquiries").selectOption("Oldest");
  await expect(names.first()).toHaveText("Visitor 06");
  // All of it stands in the address, so it is there again after loading the page and after the way back.
  await page.reload();
  await expect(names).toHaveCount(6);
  await expect(names.first()).toHaveText("Visitor 06");
  await page.goto(`${SITE}${ENQUIRY}`);
  await main.getByRole("link", { name: "Back to Enquiries" }).click();
  await expect(names).toHaveCount(6);
});

test("enquiries: the file holds what the list shows, and never the notes", async ({ page }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/enquiries?q=visitor`);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Export CSV" }).click(),
  ]);
  expect(file.suggestedFilename()).toMatch(/^enquiries-\d{4}-\d\d-\d\d\.csv$/);
  const lines = readFileSync(await file.path(), "utf8")
    .trimEnd()
    .split("\r\n");
  // All pages of the list, not only the first.
  expect(lines).toHaveLength(24);
  expect(lines[0]).toBe(
    "\uFEFFReceived,Name,Phone,Email,Company,Product or service,Capacity,Location,Message,Status,Follow-up",
  );
  expect(lines[1]).toBe(
    `2026-11-23 05:30,Visitor 01,+91 98765 43200,visitor@example.com,,${PRODUCT},250 LPH,Sargasan,Please call me in the evening.,New,`,
  );
  const answer = await page.request.get(`${SITE}/sgtadmin/enquiries/export?status=new`);
  expect(answer.headers()["cache-control"]).toContain("no-store");
  expect((await answer.text()).trim().split("\r\n")).toHaveLength(2);
});

test("enquiries: the status is changed in the list, with Undo", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/enquiries`);
  await forgetWrites(request);
  await page.getByLabel("Status of Visitor 01").selectOption("Contacted");
  await expect(page.getByText('Visitor 01 is now marked "Contacted".')).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText('Visitor 01 is now marked "New".')).toBeVisible();
  expect((await readWrites(request)).map((write) => write.body)).toEqual([
    { status: "contacted" },
    { status: "new" },
  ]);
});

test("enquiries: one opens beside the list and closes without losing the place", async ({
  page,
  request,
}) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/enquiries?q=visitor`);
  await forgetWrites(request);
  const list = `${SITE}/sgtadmin/enquiries?q=visitor`;
  const drawer = page.getByRole("dialog", { name: "Visitor 01" });
  const row = page.getByRole("link", { name: "Visitor 01", exact: true });
  const question = page.getByRole("alertdialog", { name: "Leave without saving?" });
  const problems = async () => (await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id);

  await row.click();
  await expect(drawer.getByRole("heading", { name: "Internal Notes" })).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+919876543200");
  await expect(drawer.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
    "href",
    /wa\.me\/919876543200/,
  );
  await expect(drawer.getByText("Please call me in the evening.")).toBeVisible();
  await drawer.evaluate((node) => Promise.all(node.getAnimations().map(({ finished }) => finished)));
  expect(await problems()).toEqual([]);
  // It stands at the right edge, and the list stays where it was.
  const box = (await drawer.boundingBox())!;
  expect(Math.round(box.x + box.width)).toBe(page.viewportSize()!.width);

  // Escape closes the open dropdown, not the panel. A press on a choice saves it.
  const status = drawer.getByRole("combobox", { name: "Status" });
  await status.click();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeVisible();
  await status.click();
  await drawer.getByRole("option", { name: "Contacted" }).click();
  await expect(drawer.getByText('This enquiry is now marked "Contacted".')).toBeVisible();
  await drawer.getByRole("button", { name: "Undo" }).click();
  await expect(drawer.getByText('This enquiry is now marked "New".')).toBeVisible();
  expect((await readWrites(request)).map((write) => write.body)).toEqual([
    { status: "contacted" },
    { status: "new" },
  ]);

  // Escape, the back button and Close all lead to the same list.
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(list);
  await row.click();
  await expect(page).toHaveURL(/open=/);
  await page.goBack();
  await expect(drawer).toBeHidden();
  await row.click();
  await drawer.getByRole("button", { name: "Close", exact: true }).click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(list);

  // Words that are not saved are asked about first.
  await row.click();
  await drawer.getByRole("textbox", { name: "New note" }).fill("Half a note");
  await page.keyboard.press("Escape");
  await question.getByRole("button", { name: "Stay on this page" }).click();
  await expect(drawer.getByRole("textbox", { name: "New note" })).toHaveValue("Half a note");
  await drawer.getByRole("button", { name: "Close", exact: true }).click();
  await question.getByRole("button", { name: "Leave without saving" }).click();
  await expect(drawer).toBeHidden();

  // The address of an open enquiry works by itself. On a phone it fills the screen.
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto(`${SITE}/sgtadmin/enquiries?open=${ENQUIRY.split("/").at(-1)}`);
  await expect(drawer.getByRole("heading", { name: "Internal Notes" })).toBeVisible();
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 740 });
    expect(await findProblems(page), `the drawer at ${width}px`).toEqual([]);
    expect(Math.round((await drawer.boundingBox())!.width)).toBe(width);
  }
  await drawer.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page).toHaveURL(`${SITE}/sgtadmin/enquiries`);
  await page.goto(`${SITE}/sgtadmin/enquiries?open=${ID}ff`);
  await expect(page.getByText("This enquiry no longer exists.")).toBeVisible();
});

test("one enquiry on its own page: status with Undo, and a note", async ({ page, request }) => {
  await signIn(page);
  const main = page.getByRole("main");
  await page.goto(`${SITE}${ENQUIRY}`);
  await forgetWrites(request);
  await expect(main.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+919876543200");
  await expect(main.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /wa\.me\/919876543200/);
  await expect(main.getByText("After you have talked, choose Contacted.")).toBeVisible();
  await main.getByRole("combobox", { name: "Status" }).selectOption("Contacted");
  await expect(page.getByText('This enquiry is now marked "Contacted".')).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText('This enquiry is now marked "New".')).toBeVisible();
  await main.getByRole("textbox", { name: "New note" }).fill("Call back on Monday");
  await main.getByRole("button", { name: "Save Note" }).click();
  await expect(page.getByText("Your note is saved.")).toBeVisible();
  expect((await readWrites(request)).map((write) => write.body)).toEqual([
    { status: "contacted" },
    { status: "new" },
    { enquiry_id: ENQUIRY.split("/").at(-1), text: "Call back on Monday" },
  ]);
});

test("one enquiry: call, mark and read without searching", async ({ page }) => {
  await signIn(page);
  const main = page.getByRole("main");
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(`${SITE}${ENQUIRY}`);
  const status = main.getByRole("combobox", { name: "Status" });
  const bar = (await page.getByRole("navigation", { name: "Admin" }).boundingBox())!;
  // What to do and what they need, all on the first screen of a phone.
  for (const part of [
    main.getByRole("link", { name: "Call" }),
    status,
    main.getByText("Database Only Product").first(),
  ]) {
    const box = (await part.boundingBox())!;
    expect(box.y + box.height).toBeLessThan(bar.y);
  }
  await expect(main.getByRole("link", { name: "Email", exact: true })).toHaveAttribute(
    "href",
    /^mailto:visitor@example\.com\?subject=Your%20enquiry/,
  );
  // On the smallest phone the dropdown is one line, large enough for a finger.
  await page.setViewportSize({ width: 320, height: 568 });
  const { height } = (await status.boundingBox())!;
  expect(height).toBeGreaterThanOrEqual(44);
  expect(height).toBeLessThan(50);
  // The message about the status does not lie over the note while the owner writes.
  await page.setViewportSize({ width: 1366, height: 768 });
  await status.selectOption("Closed");
  const message = page.getByText('This enquiry is now marked "Closed".');
  await expect(message).toBeVisible();
  await main.getByRole("textbox", { name: "New note" }).focus();
  await expect(message).toBeHidden();
});

test("one enquiry: copying, the ones beside it, and an answer that is missing", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: SITE });
  await signIn(page);
  const main = page.getByRole("main");
  await page.goto(`${SITE}${ENQUIRY}`);
  await main.getByRole("button", { name: "Copy phone number" }).click();
  await expect(main.getByText("The phone number is copied.")).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("+91 98765 43200");
  await main.getByRole("button", { name: "Copy email address" }).click();
  await expect(main.getByText("The email address is copied.")).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("visitor@example.com");

  // The newest is the first one. "Next" goes down the list.
  await expect(main.getByRole("button", { name: "Previous" })).toBeDisabled();
  await main.getByRole("link", { name: "Next enquiry, from Visitor 02" }).click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Visitor 02");
  // This one came from the contact form, without a product: no empty line for it.
  await expect(main.getByText("Product or service")).toHaveCount(0);
  await expect(main.getByText("Earlier changes to this enquiry were not recorded.")).toBeVisible();
  await main.getByRole("link", { name: "Previous enquiry, from Visitor 01" }).click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Visitor 01");
});

test("enquiries keep working with a database that is not updated yet", async ({ page, request }) => {
  await signIn(page);
  await request.post(CONTROL, { data: { isOldDatabase: true } });
  try {
    await page.goto(`${SITE}/sgtadmin/enquiries`);
    await expect(page.getByText("1 to 20 of 23")).toBeVisible();
    await page.goto(`${SITE}${ENQUIRY}`);
    await expect(page.getByRole("link", { name: "Call" })).toBeVisible();
    const status = page.getByRole("combobox", { name: "Status" });
    await expect(status.locator("option")).toHaveText(["New", "Contacted", "Closed"]);
    await expect(page.getByRole("heading", { name: "Internal Notes" })).toHaveCount(0);
  } finally {
    await request.post(CONTROL, { data: { isOldDatabase: false } });
  }
});

test("people can be called and written to from the lists", async ({ page }) => {
  await signIn(page);
  const main = page.getByRole("main");
  await page.goto(`${SITE}/sgtadmin/enquiries`);
  // Typed without +91: the number and both links are complete all the same.
  const call = main.getByRole("link", { name: "Call Visitor 03, +91 98765 43202" });
  await expect(call).toHaveAttribute("href", "tel:+919876543202");
  await expect(main.getByRole("link", { name: "WhatsApp Visitor 03, +91 98765 43202" })).toHaveAttribute(
    "href",
    /wa\.me\/919876543202\?text=Hello%20Visitor%2003/,
  );

  // Nothing in a row covers anything else, on any screen, and fingers get large buttons.
  const row = main.getByRole("row").filter({ hasText: "Visitor 03" });
  for (const width of [320, 390, 768, 1024, 1280, 1536]) {
    await page.setViewportSize({ width, height: 800 });
    const parts = await Promise.all(
      [
        row.getByRole("heading", { name: "Visitor 03" }),
        row.getByLabel("Status of Visitor 03"),
        call,
        row.getByRole("link", { name: /^WhatsApp/ }),
      ].map(async (part) => (await part.boundingBox())!),
    );
    for (const [index, one] of parts.entries())
      for (const other of parts.slice(index + 1)) {
        const isApart =
          one.x + one.width <= other.x ||
          other.x + other.width <= one.x ||
          one.y + one.height <= other.y ||
          other.y + other.height <= one.y;
        expect(isApart, `${width}`).toBe(true);
      }
    const smallest = Math.min(...parts.slice(1).flatMap((part) => [part.width, part.height]));
    expect(smallest, `${width}`).toBeGreaterThanOrEqual(width < 1024 ? 44 : 36);
  }
  // Everywhere else the row opens the enquiry.
  const whole = (await row.boundingBox())!;
  await page.mouse.click(whole.x + 30, whole.y + whole.height - 5);
  await expect(page.getByRole("dialog", { name: "Visitor 03" })).toBeVisible();

  // The person who is waiting is on the first screen of the dashboard, also on a phone with a low window.
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(`${SITE}/sgtadmin`);
  const first = (await main.getByRole("link", { name: "Call Visitor 01, +91 98765 43200" }).boundingBox())!;
  const bar = (await page.getByRole("navigation", { name: "Admin" }).boundingBox())!;
  expect(first.y + first.height).toBeLessThan(bar.y);
});

test("projects, clients and questions are saved", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/projects/new`);
  await page.getByRole("button", { name: "Add work photo" }).click();
  await expect(page.getByText("Add a photo.")).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles("public/images/projects/pool-filter-valves.webp");
  await page.getByLabel("What does this photo show?").fill("Pool filter with red handles");
  await page.getByLabel("First line, in large letters").fill("Pool filter");
  await page.getByLabel("What you installed").fill("Two filter vessels");
  await page.getByRole("button", { name: "Add a new group" }).click();
  await expect(page.getByLabel("Name of the new group")).toBeFocused();
  await page.getByLabel("Name of the new group").fill("Pools");
  await page.getByLabel("Which part must stay in view?").selectOption("The top");
  await page.getByRole("button", { name: "Add work photo" }).click();
  // The list takes "?added=" out of its address as soon as it has said so.
  await expect(page).toHaveURL(/\/sgtadmin\/projects(\?added=.*)?$/);
  await expect(page.getByText("was added and is on the website.")).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/clients/${ID}b2`);
  await page.getByLabel("Name of the client").fill("Renamed Client");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/faqs/${ID}b3`);
  await page.getByLabel("Page", { exact: true }).selectOption(PRODUCT);
  await page.getByLabel("Words of the link").fill("See this product");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  expect(await readWrites(request)).toMatchObject([
    {
      method: "POST",
      table: "projects",
      body: {
        headline: "Pool filter",
        group_name: "Pools",
        focus: "50% 0%",
        product_id: null,
        image: { alt: "Pool filter with red handles", width: 885, height: 590 },
      },
    },
    {
      method: "PATCH",
      table: "clients",
      body: { name: "Renamed Client", logo: { alt: "Renamed Client logo" } },
    },
    {
      method: "PATCH",
      table: "faqs",
      body: { link_href: "/products/database-only-product", link_label: "See this product" },
    },
  ]);
});

test("on a slow computer too, the cursor goes to the mistake in a closed section", async ({ page }) => {
  await signIn(page);
  await (await page.context().newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: 8 });
  const phone = page.getByLabel("Main phone number");
  const section = page.getByText("Contact Details", { exact: true });
  for (let turn = 1; turn <= 3; turn++) {
    await page.goto(`${SITE}/sgtadmin/settings`);
    await expect(page.locator("form fieldset").first()).toBeEnabled();
    await section.click();
    await phone.fill("123");
    await section.click();
    await expect(phone).toBeHidden();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(phone).toBeFocused();
  }
});

test("settings and search texts are checked and saved", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/settings`);
  // Every section starts closed.
  await expect(page.locator("form details")).toHaveCount(6);
  await expect(page.locator("form details[open]")).toHaveCount(0);
  await openSections(page);
  await expect(page.getByLabel("Main phone number")).toHaveValue("+91 98000 00001");
  await page.getByLabel("Main phone number").fill("123");
  await page.getByText("Contact Details", { exact: true }).click();
  await expect(page.getByLabel("Main phone number")).toBeHidden();
  await page.getByRole("button", { name: "Save changes" }).click();
  // The section with the mistake opens, and the box is ready to be corrected.
  await expect(page.getByText("Enter a valid phone number")).toBeVisible();
  await expect(page.getByLabel("Main phone number")).toBeFocused();
  await page.getByLabel("Main phone number").fill("98000 00009");
  const box = (number: number) => page.getByLabel(`Email address ${number}`, { exact: true });
  const addEmail = page.getByRole("button", { name: "Add email" });
  await expect(box(1)).toHaveValue("inbox@example.com");
  await expect(box(2)).toHaveValue("second@example.com");
  // Three at most: then the button makes way for a sentence.
  await addEmail.click();
  await expect(box(3)).toBeFocused();
  await expect(addEmail).toBeHidden();
  await expect(page.getByText("You can add up to 3 email addresses.")).toBeVisible();
  await box(2).fill("not an address");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByRole("button", { name: "Remove email address 1" }).click();
  await expect(box(1)).toHaveValue("not an address");
  await box(1).fill("Owner@example.com");
  await box(2).fill("sales@example.com");
  await addEmail.click();
  await page.getByRole("switch", { name: "Open on Tuesday" }).click();
  await page.getByLabel("Tuesday, closing time").fill("13:00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/seo`);
  await page.getByRole("button", { name: "Edit About" }).click();
  await expect(page.getByLabel("Title in Google")).toHaveValue("Database about title");
  await page.getByLabel("Title in Google").fill("New about title");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("About is saved.")).toBeVisible();

  expect(await readWrites(request)).toMatchObject([
    {
      table: "site_settings",
      body: {
        phone: "+919800000009",
        inquiry_emails: ["owner@example.com", "sales@example.com"],
        hours: {
          Monday: { opens: "10:00", closes: "17:00" },
          Tuesday: { opens: "10:00", closes: "13:00" },
          Sunday: null,
        },
      },
    },
    { table: "page_seo", body: { path: "/about", title: "New about title" } },
  ]);
});

test("SEO Settings: words of a product, and the codes of Google and Bing", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/seo`);
  const parts = page.getByRole("group", { name: "What to change" });
  await parts.getByRole("button", { name: "Services" }).click();
  await expect(page.getByText("There are no services yet.")).toBeVisible();
  await parts.getByRole("button", { name: "Products" }).click();
  await page.getByRole("button", { name: /^Edit / }).click();
  const title = page.getByLabel("Title in Google");
  const preview = page.getByRole("region", { name: "Live Preview" });
  // A long title is allowed, with a word of advice. Only a very long one is refused.
  await title.fill("x".repeat(71));
  await expect(page.getByText("Long. Google may cut it off")).toBeVisible();
  await title.fill("x".repeat(201));
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Too long. Use 200 letters or fewer.")).toBeVisible();
  await title.fill("RO plant in Gandhinagar");
  await expect(preview.getByText("RO plant in Gandhinagar")).toHaveCount(2);
  await page.getByLabel("Text in Google").fill("");
  await expect(preview.getByText("Exists only in the test database.")).toHaveCount(2);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/ is saved\.$/)).toBeVisible();

  await parts.getByRole("button", { name: "Website" }).click();
  await page.getByLabel("Google code").fill("not a code");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/This is not a Google code/)).toBeVisible();
  // Another part of the page would lose the code, so it asks.
  await parts.getByRole("button", { name: "Pages" }).click();
  await page.getByRole("button", { name: "Stay on this page" }).click();
  const code = "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG";
  await page.getByLabel("Google code").fill(`<meta name="google-site-verification" content="${code}" />`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved. New links use it now.")).toBeVisible();

  expect(await readWrites(request)).toMatchObject([
    { table: "products", body: { seo_title: "RO plant in Gandhinagar", seo_description: null } },
    { table: "site_settings", body: { share_image: null, google_code: code, bing_code: null } },
  ]);
});

test("menus are hidden and shown under Website Settings", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/settings`);
  await openSections(page);
  const menu = page.getByRole("navigation", { name: "Admin" });
  const save = async () => {
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();
  };
  await expect(menu.getByRole("link")).toHaveCount(11);
  await expect(page.getByRole("switch", { name: /in the menu$/ })).toHaveCount(10);
  await page.getByRole("switch", { name: "Show FAQs in the menu" }).click();
  await page.getByRole("switch", { name: "Show Enquiries in the menu" }).click();
  await save();
  await expect(menu.getByRole("link")).toHaveCount(9);
  await expect(menu.getByRole("link", { name: /FAQs|Enquiries/ })).toHaveCount(0);

  // The page itself still works, and the bar of a phone follows the setting too.
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(`${SITE}/sgtadmin/faqs`);
  await expect(page.getByRole("heading", { level: 1, name: "FAQs" })).toBeVisible();
  await expect(menu.getByRole("link")).toHaveText(["Dashboard", "Products"]);
  await page.setViewportSize({ width: 1280, height: 780 });

  await page.goto(`${SITE}/sgtadmin/settings`);
  await openSections(page);
  await expect(page.getByRole("switch", { name: "Show FAQs in the menu" })).not.toBeChecked();
  await page.getByRole("switch", { name: "Show FAQs in the menu" }).click();
  await page.getByRole("switch", { name: "Show Enquiries in the menu" }).click();
  await save();
  await expect(menu.getByRole("link")).toHaveCount(11);
  expect(await readWrites(request)).toMatchObject([
    { table: "site_settings", body: { hidden_menus: ["/admin/enquiries", "/admin/faqs"] } },
    { table: "site_settings", body: { hidden_menus: [] } },
  ]);
});

test("a login that ended does not take away what was typed", async ({ page, context, request }) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  const name = page.getByLabel("Name of the product");
  await expect(name).toBeEnabled();
  await forgetWrites(request);
  await name.fill("A name that took long to find");
  const login = await context.cookies();
  await context.clearCookies();
  const save = page.getByRole("button", { name: "Save changes" });
  await save.click();
  const message = page.getByRole("main").getByRole("alert");
  await expect(message).toContainText("Your login has ended.");
  await expect(name).toHaveValue("A name that took long to find");
  expect(await readWrites(request)).toEqual([]);

  // The database does not answer for a moment: also then the form stays.
  await context.addCookies(login);
  await request.post(CONTROL, { data: { brokenTable: "admin_users" } });
  await save.click();
  await expect(message).toContainText("The website did not answer, so nothing was changed.");
  await expect(name).toHaveValue("A name that took long to find");
  await request.post(CONTROL, { data: { brokenTable: "" } });

  // Signing in again in another tab is enough.
  await context.clearCookies();
  await save.click();
  const [other] = await Promise.all([
    context.waitForEvent("page"),
    message.getByRole("link", { name: "Open the login page" }).click(),
  ]);
  await signIn(other);
  await save.click();
  await expect(page.getByText("Saved. Visitors see the new version now.")).toBeVisible();
  expect(await readWrites(request)).toMatchObject([{ body: { name: "A name that took long to find" } }]);

  // A switch in a list says the same.
  await page.goto(`${SITE}/sgtadmin/products`);
  await context.clearCookies();
  await page.getByRole("switch", { name: `Show ${PRODUCT} on the website` }).click();
  await expect(page.getByText("Your login has ended.")).toBeVisible();
  await expect(page).toHaveURL(`${SITE}/sgtadmin/products`);
});

test("words typed while the form is being saved stay, as unsaved changes", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  const name = page.getByLabel("Name of the product");
  await expect(name).toBeEnabled();
  await forgetWrites(request);
  await name.fill("First");
  await answerLate(page, 1000);
  // The button says "Saving..." while the rules of the form still load. Words typed then belong to this save.
  const isSent = page.waitForRequest(
    (sent) => sent.method() === "POST" && !!sent.postData()?.includes("First"),
  );
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("button", { name: "Saving..." })).toBeVisible();
  await isSent;
  await name.fill("Second");
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();
  await expect(name).toHaveValue("Second");
  await expect(page.getByText("Unsaved changes")).toBeVisible();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved. Visitors see the new version now.")).toBeVisible();
  expect((await readWrites(request)).map(({ body }) => (body as { name: string }).name)).toEqual([
    "First",
    "Second",
  ]);
});

test("a new item is added once, also when the list is slow and the button is pressed again", async ({
  page,
  request,
}) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/faqs/new`);
  await forgetWrites(request);
  await page.getByLabel("Question", { exact: false }).and(page.getByRole("textbox")).first().fill("Once?");
  await page.locator("textarea").first().fill("Once.");
  await page.route("**/sgtadmin/faqs?added*", async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.getByRole("button", { name: "Add question" }).click();
  const saving = page.getByRole("button", { name: "Saving..." });
  await expect.poll(async () => (await readWrites(request)).length).toBe(1);
  await page.waitForTimeout(500);
  await expect(saving).toBeDisabled();
  await saving.click({ force: true });
  await expect(page.getByRole("heading", { level: 1, name: "FAQs" })).toBeVisible();
  expect(await readWrites(request)).toHaveLength(1);
});

test("a photo that was removed while its replacement was on the way stays away", async ({
  page,
  request,
}) => {
  const [product] = await likeTheProduct(request, [
    { images: [{ src: "/images/projects/ro-100-lph.webp", alt: "A system", fit: "cover" }] },
  ]);
  await request.post(CONTROL, { data: { rows: { products: [product] } } });
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  await openSections(page);
  await page.route("**/sgtadmin/uploads", async (route) => {
    await new Promise((done) => setTimeout(done, 800));
    await route.continue();
  });
  const replacement = "public/images/projects/pool-filter-valves.webp";
  const uploaded = page.waitForResponse("**/sgtadmin/uploads");
  await page.getByLabel("Replace photo 1: choose a file").setInputFiles(replacement);
  await page.getByRole("button", { name: "Remove photo 1" }).click();
  await expect(page.getByText("Photo removed.")).toBeVisible();
  await uploaded;
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Remove photo 1" })).toHaveCount(0);
});

test("Try again brings a page back that could not be loaded", async ({ page, request }) => {
  await signIn(page);
  await request.post(CONTROL, { data: { brokenTable: "product_models" } });
  await page.goto(`${SITE}/sgtadmin/models`);
  const problem = page.getByRole("heading", { level: 1, name: "This page could not be loaded" });
  await expect(problem).toBeVisible();
  // Too early: the page is asked for again, and the message stays.
  const asked = page.waitForResponse((answer) => answer.url().includes("/sgtadmin/models?_rsc"));
  await page.getByRole("button", { name: "Try again" }).click();
  // The browser does not always report the end of an answer that breaks off, so not longer than 3 seconds.
  await Promise.race([(await asked).finished(), page.waitForTimeout(3000)]);
  await expect(problem).toBeVisible();
  await request.post(CONTROL, { data: { brokenTable: "" } });
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Product Range" })).toBeVisible();
});

test("without a connection the login page and the password form say so", async ({
  page,
  context,
  request,
}) => {
  await page.goto(`${SITE}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("You are not signed in. Check your internet connection")).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/profile`);
  await page.getByLabel("Current password").fill("stub-only");
  await page.getByLabel("New password", { exact: true }).fill("long enough words");
  await page.getByLabel("New password again").fill("long enough words");
  await request.post(CONTROL, { data: { loginFails: true } });
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("The login service cannot be reached.")).toBeVisible();
});

test("the password changes only with the current one", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/profile`);
  await forgetWrites(request);
  const fill = async (current: string, next: string, repeat = next) => {
    await page.getByLabel("Current password").fill(current);
    await page.getByLabel("New password", { exact: true }).fill(next);
    await page.getByLabel("New password again").fill(repeat);
    await page.getByRole("button", { name: "Change password" }).click();
  };
  await fill("stub-only", "long enough words", "something else");
  await expect(page.getByText("This is not the same as the new password.")).toBeVisible();
  await fill("not the password", "long enough words");
  await expect(page.getByText("The current password is not correct.")).toBeVisible();
  expect(await readWrites(request)).toEqual([]);
  await fill("stub-only", "long enough words");
  await expect(page.getByText("Your password is changed.")).toBeVisible();
  expect(await readWrites(request)).toMatchObject([
    { table: "login", body: { password: "long enough words" } },
  ]);
});

test("products get a category on the Categories page, with Undo", async ({ page, request }) => {
  const group = { id: "00000000-0000-4000-8000-0000000000cc", name: "Test Group", slug: "test-group" };
  await request.post(CONTROL, { data: { categories: [{ ...group, description: "", sort_order: 10 }] } });
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/categories`);
  await forgetWrites(request);
  await page.getByLabel(`Category for ${PRODUCT}`).selectOption(group.name);
  await expect(page.getByText(`${PRODUCT} is now in ${group.name}.`)).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Changed back.")).toBeVisible();

  await page.getByRole("button", { name: `Manage products in ${group.name}` }).click();
  await page.getByRole("checkbox", { name: new RegExp(PRODUCT) }).check();
  await page.getByRole("button", { name: "Save products" }).click();
  await expect(page.getByText(`${group.name} now has 1 product.`)).toBeVisible();
  expect((await readWrites(request)).map((write) => write.body)).toEqual([
    { category_id: group.id },
    { category_id: null },
    { category_id: group.id },
  ]);
});

test("editing shows a preview, warns about unsaved changes and saves", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  await forgetWrites(request);
  const preview = page.getByRole("region", { name: "Live Preview" });
  await expect(preview).toContainText("On website");
  await page.getByLabel("Name of the product").fill("Renamed Product");
  await expect(preview).toContainText("Renamed Product");
  // What is typed is not what visitors see yet, and the preview says so.
  await expect(preview).toContainText("Not saved yet");

  const question = page.getByRole("alertdialog", { name: "Leave without saving?" });
  await page.getByRole("link", { name: "All products" }).click();
  await question.getByRole("button", { name: "Stay on this page" }).click();
  await expect(question).toBeHidden();
  await expect(page).toHaveURL(`${SITE}${EDIT}`);

  await page.getByLabel("Subtitle").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Not saved yet. Please check: Subtitle.")).toBeVisible();
  await page.getByLabel("Subtitle").fill("A new description.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved. Visitors see the new version now.")).toBeVisible();
  const writes = await readWrites(request);
  expect(writes).toMatchObject([
    { method: "PATCH", table: "products", body: { name: "Renamed Product", slug: "database-only-product" } },
  ]);
  // The words in Google belong to SEO Settings: not in this form, and not touched by saving it.
  await expect(page.getByText("Title in Google")).toHaveCount(0);
  expect(JSON.stringify(writes)).not.toContain("seo_");
});

test("a product is deleted only after a second question", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  await forgetWrites(request);
  await page.getByRole("button", { name: "Delete product" }).click();
  await page.getByRole("button", { name: "Keep it" }).click();
  expect(await readWrites(request)).toEqual([]);
  await page.getByRole("button", { name: "Delete product" }).click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  // The list says so once: the note leaves the address, so a reload does not repeat it.
  await expect(page.getByText("The product was deleted.")).toBeVisible();
  await expect(page).toHaveURL(`${SITE}/sgtadmin/products`);
  expect(await readWrites(request)).toMatchObject([{ method: "DELETE", table: "products" }]);
});

const ai = (request: APIRequestContext, answer: unknown, status = 200, reason = "") =>
  request.post(CONTROL, {
    data: {
      ai: { status, reason, answer: typeof answer === "string" ? answer : JSON.stringify(answer) },
      aiRequests: [],
    },
  });
const readAiRequests = async (request: APIRequestContext) =>
  (await (await request.get(CONTROL)).json()).aiRequests as {
    key: string;
    body: { input: string; model: string; store: boolean };
  }[];

test("Write with AI shows its texts first, names what it added, and saves nothing", async ({
  page,
  request,
}) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  await forgetWrites(request);
  await ai(request, {
    shortDescription: "RO plant for hotels, 500 LPH.",
    description: "Purifies 500 LPH (litres per hour).\n\n\nIt has a 2-year warranty.",
  });
  const short = page.getByRole("textbox", { name: "Subtitle" });
  const full = page.getByLabel("Product Overview");

  await page.getByRole("button", { name: "Write with AI" }).click();
  const words = page.getByLabel("Tell us about the product in a few words");
  await expect(words).toBeFocused();
  const problems = async () => (await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id);
  expect(await problems()).toEqual([]);
  await words.fill("call Ramesh 98765 43210");
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByText("Take out the phone number or email address first.")).toBeVisible();
  expect(await readAiRequests(request)).toEqual([]);

  await words.fill("હોટલ માટે RO plant, ૫૦૦ LPH");
  await page.getByRole("button", { name: "Write text" }).click();
  // First the owner reads. A text with something the owner did not say, or in place of another, is not ticked.
  const review = page.getByRole("group", { name: "Choose what to use" });
  await expect(review.getByText("Use it only if it is true: 2-year, warranty")).toBeVisible();
  await expect(review.getByText("Now: Exists only in the test database.")).toBeVisible();
  for (const box of await review.getByRole("checkbox").all()) await expect(box).not.toBeChecked();
  await expect(review.getByRole("button", { name: "Use the ticked texts" })).toBeDisabled();
  await expect(short).toHaveValue("Exists only in the test database.");
  expect(await problems()).toEqual([]);
  await review.getByRole("checkbox", { name: "Use the new Subtitle" }).check();
  await review.getByRole("checkbox", { name: "Use the new Overview" }).check();
  await review.getByRole("button", { name: "Use 2 texts" }).click();
  await expect(page.getByText("2 texts were filled in. Read it, then save.")).toBeVisible();
  expect(await problems()).toEqual([]);
  await expect(words).toBeHidden();
  await expect(short).toHaveValue("RO plant for hotels, 500 LPH.");
  await expect(full).toHaveValue("Purifies 500 LPH (litres per hour).\n\nIt has a 2-year warranty.");

  const [sent] = await readAiRequests(request);
  expect(sent.key).toBe("ai-stub");
  expect(sent.body).toMatchObject({ model: "gemini-3.5-flash-lite", store: false });
  expect(sent.body.input).toContain("હોટલ માટે RO plant");
  expect(sent.body.input).toContain("Name: Database Only Product");
  expect(JSON.stringify(sent.body)).not.toContain("Visitor");

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Read it, then save.")).toBeHidden();
  await expect(short).toHaveValue("Exists only in the test database.");
  await expect(full).toHaveValue("");
  expect(await readWrites(request)).toEqual([]);
});

test("Write with AI answers a question, and the message goes when it is saved", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/faqs/new`);
  await ai(request, { shortAnswer: "Yes, we do.", details: "We test the water at your place." });
  await page.getByLabel("Question", { exact: true }).fill("Do you test water?");
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByText("Write a few words first.")).toBeVisible();
  expect(await readAiRequests(request)).toEqual([]);

  await page.getByLabel("Your answer in a few words").fill("yes, at your place");
  await page.getByRole("button", { name: "Write text" }).click();
  await page.getByRole("button", { name: "Use this text" }).click();
  await expect(page.getByLabel("Answer", { exact: true })).toHaveValue(
    "Yes, we do.\n\nWe test the water at your place.",
  );
  const message = page.getByText("Read it, then save.");
  await expect(message).toBeVisible();
  await forgetWrites(request);
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(message).toBeHidden();
  await expect(page).toHaveURL(/sgtadmin\/faqs(\?added=.*)?$/);
  expect(await readWrites(request)).toMatchObject([
    { method: "POST", table: "faqs", body: { answer: "Yes, we do.\n\nWe test the water at your place." } },
  ]);
});

test("Write with AI fills every box of a model it has something for", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/models/new`);
  await ai(request, {
    name: "100 LPH RO with cooler",
    shortDescription: "RO system for a school, 100 LPH.",
    capacity: "100 LPH",
    price: "",
    features: ["With water cooler", "For schools"],
    specifications: [
      { label: "Output", value: "100 LPH" },
      // Nobody gave these two, so they never reach the form.
      { label: "Recovery", value: "75%" },
      { label: "Certificate", value: "ISO 9001" },
    ],
  });
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByLabel("Tell us about the model in a few words").fill("100 LPH for a school");
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByText(/^Left out, because you did not mention it: .*75%/)).toBeVisible();
  await page.getByRole("button", { name: "Use 5 texts" }).click();
  await expect(page.getByLabel("Subtitle")).toHaveValue("RO system for a school, 100 LPH.");
  await expect(page.getByLabel("Name of the model")).toHaveValue("100 LPH RO with cooler");
  await expect(page.getByLabel("Capacity", { exact: true })).toHaveValue("100 LPH");
  await expect(page.getByLabel("Price")).toHaveValue("");
  await expect(page.getByLabel("Key Features", { exact: true })).toHaveValue(
    "With water cooler\nFor schools",
  );
  await expect(page.getByLabel("Value of detail 1")).toHaveValue("100 LPH");
  await expect(page.getByLabel("Value of detail 2")).toHaveCount(0);
  const preview = page.getByRole("region", { name: "Live Preview" });
  for (const words of ["100 LPH RO with cooler", "RO system for a school", "With water cooler", "Output"])
    await expect(preview).toContainText(words);
  await expect(page.getByText("Read it, then save.")).toBeVisible();
});

test("when the AI cannot help, the text stays and the message says why", async ({ page, request }) => {
  await signIn(page);
  // The smallest phone: the save bar must not hide the message.
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(`${SITE}${EDIT}`);
  await page.getByRole("button", { name: "Write with AI" }).click();
  const bar = page.locator("[data-save-bar]");
  const cases: [string, () => Promise<unknown>][] = [
    ["The free AI limit is reached for now.", () => ai(request, "", 429, "RATE_LIMIT_EXCEEDED")],
    ["Google does not accept the AI key", () => ai(request, "", 400, "API_KEY_INVALID")],
    ["The free AI is busy right now.", () => ai(request, "", 0)],
    ["The free AI is busy right now.", () => ai(request, "not what was asked")],
    [
      "The AI gave no usable text.",
      () => ai(request, { shortDescription: "x".repeat(201), description: "y" }),
    ],
  ];
  for (const [message, prepare] of cases) {
    await prepare();
    await page.getByRole("button", { name: "Write text" }).click();
    const alert = page.getByRole("alert").filter({ hasText: message });
    await expect(alert).toBeVisible();
    const [box, barBox] = [await alert.boundingBox(), await bar.boundingBox()];
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(barBox!.y);
    await expect(page.getByLabel("Subtitle")).toHaveValue("Exists only in the test database.");
  }
});

test("a busy AI is asked again with the second free model", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/faqs/new`);
  await request.post(CONTROL, {
    data: {
      aiRequests: [],
      ai: {
        status: 200,
        answer: JSON.stringify({ shortAnswer: "Yes, we do.", details: "" }),
        busyModel: "gemini-3.5-flash-lite",
      },
    },
  });
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByLabel("Your answer in a few words").fill("yes we do");
  await page.getByRole("button", { name: "Write text" }).click();
  await page.getByRole("button", { name: "Use this text" }).click();
  await expect(page.getByRole("textbox", { name: "Answer", exact: true })).toHaveValue("Yes, we do.");
  const models = (await readAiRequests(request)).map(({ body }) => body.model);
  expect(models).toEqual(["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
});

test("only an admin can use the AI", async ({ page, request, playwright }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products/new`);
  await ai(request, { shortDescription: "A pump.", description: "A pump for homes." });
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByLabel("Tell us about the product in a few words").fill("a pump");
  const [call] = await Promise.all([
    page.waitForRequest((sent) => sent.method() === "POST" && Boolean(sent.headers()["next-action"])),
    page.getByRole("button", { name: "Write text" }).click(),
  ]);
  await expect(page.getByRole("checkbox", { name: "Use the new Subtitle" })).toBeChecked();
  expect(await readAiRequests(request)).toHaveLength(1);

  // The same call from someone who is not signed in.
  const stranger = await playwright.request.newContext();
  const headers = await call.allHeaders();
  const names = Object.keys(headers).filter(
    (name) => !name.startsWith(":") && !["cookie", "content-length"].includes(name),
  );
  const answer = await stranger.post(call.url(), {
    headers: Object.fromEntries(names.map((name) => [name, headers[name]])),
    data: call.postDataBuffer() ?? "",
    maxRedirects: 0,
  });
  expect(await answer.text()).not.toContain("A pump");
  expect(await readAiRequests(request)).toHaveLength(1);
  await stranger.dispose();
});

test("a model goes from the admin panel to an enquiry", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/models/new`);
  await forgetWrites(request);
  await page.getByLabel("Product", { exact: true }).selectOption({ label: PRODUCT });
  await page.getByLabel("Name of the model").fill("250 LPH Model");
  await page.getByLabel("Capacity", { exact: true }).fill("250 LPH");
  await page.getByRole("switch", { name: "Show on the website" }).click();
  await page.getByRole("button", { name: "Add model" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Product Range" })).toBeVisible();
  expect(await readWrites(request)).toMatchObject([
    {
      method: "POST",
      table: "product_models",
      body: {
        product_id: `${ID}aa`,
        name: "250 LPH Model",
        capacity: "250 LPH",
        price: null,
        is_published: true,
      },
    },
  ]);

  // What visitors see: the card, the window with everything, and the form with its product chosen and the model named.
  const name = "Database Only Model 100 LPH";
  await page.goto(`${SITE}/products/database-only-product`);
  const models = page.getByRole("region", { name: "Product Range" });
  await expect(models.getByRole("heading", { level: 3, name })).toBeVisible();
  await models.getByRole("button", { name: `View details of ${name}` }).click();
  const window = page.getByRole("dialog", { name });
  await expect(window.getByRole("heading", { name: "Technical Specifications" })).toBeVisible();
  await expect(window.getByRole("heading", { name: "Key Features" })).toBeVisible();
  await expect(window.getByRole("link", { name: /WhatsApp us/ })).toHaveAttribute(
    "href",
    /Database%20Only%20Model%20100%20LPH/,
  );
  // The window fades in. Colours can only be measured once it is there completely.
  await window.evaluate((node) => Promise.all(node.getAnimations().map(({ finished }) => finished)));
  expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await findProblems(page), "the model window at 320px").toEqual([]);
  await window.getByRole("link", { name: `Enquire now about ${name}` }).click();
  await expect(page.locator("#quote-item")).toHaveValue(PRODUCT);

  await forgetWrites(request);
  await page.getByLabel("Where do you need it?").fill("Sargasan");
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Phone number").fill("98765 43210");
  await useOwnAddress(page);
  await takeTimeToType(page);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect
    .poll(async () => (await readWrites(request)).filter((write) => write.table === "enquiries"))
    .toMatchObject([
      { method: "POST", body: { kind: "quote", item: PRODUCT, message: `I am asking about ${name}.` } },
    ]);
});
