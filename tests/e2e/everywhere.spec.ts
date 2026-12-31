import { expect, test, type Page } from "@playwright/test";
import {
  clientRow,
  emptyHands,
  fillWebsite,
  modelRow,
  newVisitor,
  openSections,
  PICTURE,
  productRow,
  projectRow,
  readRows,
  serviceRow,
  setStub,
  SITE,
} from "../support/website";

/**
 * From the panel to every place on the website that shows it. Here the stand-in database keeps the changes, so
 * each test types something in the panel as the owner would, saves it, and looks at the pages as a visitor.
 */
const PAGES = [
  "/",
  "/products",
  "/services",
  "/projects",
  "/about",
  "/contact",
  "/blog",
  "/faqs",
  "/ahmedabad",
  "/gandhinagar",
  "/request-a-quote",
  "/privacy",
];
const PHOTO = "public/images/projects/pool-filter-valves.webp";
const CATEGORY = {
  id: "00000000-0000-4000-8000-990000000001",
  slug: "purifiers",
  name: "Purifiers",
  description: "",
  sort_order: 1,
};
const MAP = "https://www.google.com/maps/embed?pb=!1m18!2d72.5!3d23.5!3m3!1m2!1s0x395c2b:0x10!2sShop";

test.describe.configure({ timeout: 60_000 });

async function prepare(page: Page, rows: Record<string, Record<string, unknown>[]> = {}) {
  await fillWebsite(page, rows, [CATEGORY]);
  await setStub(page.request, { keepsChanges: true });
}
test.afterEach(({ page }) => emptyHands(page));

const save = (page: Page, name = "Save changes") => page.getByRole("button", { name }).click();
/** What a visitor gets at this address, as text. The structured data and the words for Google are in it. */
const sourceOf = async (visitor: Page, path: string) => (await visitor.request.get(path)).text();

/* ------------------------------------------------------------------ every box */

test("every box of a new product and a new model shows on the page of the product", async ({
  page,
  browser,
}) => {
  await prepare(page, { services: [serviceRow(1)] });
  await page.goto(`${SITE}/sgtadmin/products/new`);
  await openSections(page);
  const box = (label: string) => page.getByLabel(label, { exact: true });
  await box("Name of the product").fill("Seaside RO & Filter");
  await box("Subtitle").fill("For houses near the sea.");
  await box("Category").selectOption("Purifiers");
  await box("Capacity shown to visitors").fill("20 to 80 LPH");
  await box("Smallest, litres per hour").fill("20");
  await box("Largest, litres per hour").fill("80");
  await page.getByRole("button", { name: "Add a size" }).click();
  await box("Size 1").fill("40 LPH");
  await box("Who size 1 suits").fill("A family of ten");
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await box("What does this photo show?").fill("The filter beside a window");
  await box("Product Overview").fill("It makes salty water fresh.\n\nIt stands under the sink.");
  await box("Key Features").fill("Quiet pump: you hardly hear it\nSmall tank");
  await box("Where it is used").selectOption("Homes");
  await box("Where it is used").selectOption("Guest houses");
  await page.getByRole("button", { name: "Add a detail" }).click();
  await box("Detail 1").fill("Weight");
  await box("Value of detail 1").fill("12 kg");
  await box("Service to show").selectOption("Test Service 1");
  await expect(box("Last part of the web address")).toHaveValue("seaside-ro-and-filter");
  await page.getByRole("switch", { name: "Show on the website" }).click();
  await save(page, "Add product");
  await expect(page.getByText("Seaside RO & Filter was added and is on the website.")).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/models/new`);
  await openSections(page);
  await box("Product").selectOption("Seaside RO & Filter");
  await box("Name of the model").fill("Seaside 40");
  await box("Capacity").fill("40 LPH");
  await box("Price").fill("₹12,500");
  await box("Subtitle").fill("The one for a family.");
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await box("What does this photo show?").fill("The small one from the front");
  await box("Key Features").fill("Two taps");
  await page.getByRole("button", { name: "Add a detail" }).click();
  await box("Detail 1").fill("Height");
  await box("Value of detail 1").fill("45 cm");
  await page.getByRole("switch", { name: "Show on the website" }).click();
  await save(page, "Add model");
  await expect(page.getByText("Seaside 40 was added and is on the website.")).toBeVisible();

  const visitor = await newVisitor(browser);
  await visitor.goto("/products/seaside-ro-and-filter");
  const main = visitor.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Seaside RO & Filter");
  await expect(main.getByRole("button", { name: /^View larger photo: The filter beside/ })).toBeVisible();
  for (const words of [
    "For houses near the sea.",
    "20 to 80 LPH",
    "A family of ten",
    "It makes salty water fresh.",
    "It stands under the sink.",
    "you hardly hear it",
    "Homes",
    "Guest houses",
    "Weight",
    "12 kg",
    "Test Service 1",
    "₹12,500",
  ])
    await expect(main.getByText(words, { exact: true }).first(), words).toBeVisible();
  await main.getByRole("button", { name: "View details of Seaside 40" }).click();
  const model = visitor.getByRole("dialog", { name: "Seaside 40" });
  for (const words of ["40 LPH", "₹12,500", "The one for a family.", "Two taps", "Height", "45 cm"])
    await expect(model.getByText(words, { exact: true }), words).toBeVisible();
  await expect(
    model.getByRole("button", { name: "View larger photo: The small one from the front" }),
  ).toBeVisible();
});

test("every box of a new service shows on its page", async ({ page, browser }) => {
  await prepare(page);
  await page.goto(`${SITE}/sgtadmin/services/new`);
  await openSections(page);
  const box = (label: string) => page.getByLabel(label, { exact: true });
  await box("Name of the service").fill("Tank cleaning");
  await box("Subtitle").fill("Clean tanks for clean water.");
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await box("What does this photo show?").fill("A clean tank");
  await box("Service Overview").fill("We empty the tank.\n\nThen we clean it.");
  await box("What we do").fill("Empty it\nScrub it\n\nFill it again");
  await box("Suitable for").fill("Homes\nSchools");
  await box("Last part of the web address").fill("clean-tanks");
  await page.getByRole("switch", { name: "Show on the website" }).click();
  await save(page, "Add service");
  await expect(page.getByText("Tank cleaning was added and is on the website.")).toBeVisible();

  const visitor = await newVisitor(browser);
  await visitor.goto("/services/clean-tanks");
  const main = visitor.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Tank cleaning");
  await expect(main.getByRole("button", { name: "View larger photo: A clean tank" })).toBeVisible();
  for (const words of ["Clean tanks for clean water.", "We empty the tank.", "Then we clean it.", "Schools"])
    await expect(main.getByText(words, { exact: true }).first(), words).toBeVisible();
  const jobs = visitor.getByRole("region", { name: "What we do" }).getByRole("listitem");
  await expect(jobs).toHaveText(["Empty it", "Scrub it", "Fill it again"]);
});

/* ------------------------------------------------------------------ every page */

test("a product with a new name and address has them on every page, and the old ones are gone", async ({
  page,
  browser,
}) => {
  await prepare(page, {
    products: [productRow(1, { name: "Old Name RO", service_id: serviceRow(1).id }), productRow(2)],
    services: [serviceRow(1)],
    projects: [projectRow(1, { product_id: productRow(1).id })],
    product_models: [modelRow(1)],
  });
  const visitor = await newVisitor(browser);
  const places = [...PAGES, "/products/test-product-2", "/services/test-service-1"];
  // Every page has the quote window with the list of products, so the name is everywhere.
  for (const path of places) expect(await sourceOf(visitor, path), path).toContain("Old Name RO");

  await page.goto(`${SITE}/sgtadmin/products/test-product-1`);
  await openSections(page);
  await page.getByLabel("Name of the product").fill("New Name RO");
  await page.getByLabel("Last part of the web address").fill("new-name-ro");
  await save(page);
  await expect.poll(async () => (await readRows(page.request)).products[0].slug).toBe("new-name-ro");

  for (const path of [...places, "/products/new-name-ro", "/sitemap.xml"]) {
    const text = await sourceOf(visitor, path);
    expect(text, path).not.toContain("Old Name RO");
    expect(text, path).not.toContain("test-product-1");
    expect(text, path).toContain(path === "/sitemap.xml" ? "/products/new-name-ro<" : "New Name RO");
  }
  expect((await visitor.request.get("/products/test-product-1")).status()).toBe(404);
  // The places where a visitor can press the name: card, related product, service page and project.
  for (const path of [
    "/",
    "/products",
    "/products/test-product-2",
    "/services/test-service-1",
    "/projects",
  ]) {
    await visitor.goto(path);
    const links = visitor.getByRole("main").locator('a[href="/products/new-name-ro"]');
    await expect(links.first(), path).toBeVisible();
  }
});

test("a photo that is replaced changes on every page that shows it", async ({ page, browser }) => {
  const images = [{ ...PICTURE, fit: "cover" }];
  const logo = { ...PICTURE, src: "/images/projects/utc-ro-system.webp" };
  await prepare(page, {
    clients: [clientRow(1, { logo })],
    products: [productRow(1, { images, service_id: serviceRow(1).id }), productRow(2, { images: [] })],
    services: [serviceRow(1, { images: [] })],
    projects: [],
    product_models: [],
  });
  const visitor = await newVisitor(browser);
  const places = ["/", "/products", "/products/test-product-1", "/products/test-product-2"];
  const pictures = async (path: string) => {
    await visitor.goto(path);
    return visitor
      .getByRole("main")
      .locator("img")
      .evaluateAll((all: HTMLImageElement[]) => all.map((image) => decodeURIComponent(image.src)).join(" "));
  };
  for (const path of places) expect(await pictures(path), path).toContain(PICTURE.src);
  await page.goto(`${SITE}/sgtadmin/products/test-product-1`);
  await page.getByText("Photos", { exact: true }).click();
  await page
    .getByLabel("Replace photo 1: choose a file")
    .setInputFiles("public/images/projects/softener-front-view.webp");
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();
  await save(page);
  await expect(page.getByText("Saved. Visitors see the new version now.")).toBeVisible();
  for (const path of places) {
    const now = await pictures(path);
    expect(now, path).toContain("/storage/v1/object/public/catalog/uploads/");
    expect(now, path).not.toContain(PICTURE.src);
  }
});

test("a project that is no longer featured leaves the homepage and stays on the Projects page", async ({
  page,
  browser,
}) => {
  await prepare(page, { projects: [projectRow(1), projectRow(2)] });
  const visitor = await newVisitor(browser);
  const photo = visitor.getByRole("button", { name: "View larger photo: 100 LPH: Test Project 1" });
  await visitor.goto("/");
  await expect(photo).toBeVisible();
  await page.goto(`${SITE}/sgtadmin/projects`);
  await page.getByRole("link", { name: "Edit 100 LPH: Test Project 1" }).click();
  // The form fills its boxes when its code has loaded. Before that every box looks empty.
  const onHomepage = page.getByRole("checkbox", { name: /homepage/ });
  await expect(onHomepage).toBeChecked();
  await onHomepage.uncheck();
  await expect(page.getByText("Unsaved changes").first()).toBeVisible();
  await save(page);
  await expect(page.getByText("Saved. Visitors see the new version now.")).toBeVisible();
  await visitor.goto("/");
  await expect(visitor.getByRole("button", { name: /View larger photo: 200 LPH/ })).toBeVisible();
  await expect(photo).toHaveCount(0);
  await visitor.goto("/projects");
  await expect(photo).toBeVisible();
});

test("every contact detail of Website Settings reaches every page that shows it", async ({
  page,
  browser,
}) => {
  await prepare(page, { products: [productRow(1)] });
  await page.goto(`${SITE}/sgtadmin/settings`);
  await openSections(page);
  const box = (label: string) => page.getByLabel(label, { exact: true });
  // As the owner would type them. The website writes them all in the same way.
  await box("Main phone number").fill("98000-11111");
  await box("Second phone number").fill("079 2222 3333");
  await box("WhatsApp number").fill("+91 98000 44444");
  await box("Email address").fill("office@example.org");
  await box("First WhatsApp message").fill("Good morning & hello");
  await box("Address").fill("Shop 9, Lake Street, Harbour Side");
  await box("City").fill("Newtown");
  await box("State").fill("Test State");
  await box("PIN code").fill("400001");
  await box("Google map").fill(`<iframe src="${MAP}" width="600"></iframe>`);
  await box("Places you serve").fill("Newtown\nOldtown\nTest State");
  await page.getByRole("switch", { name: "Open on Tuesday" }).click();
  await box("Tuesday, opening time").fill("08:15");
  await box("Tuesday, closing time").fill("13:45");
  await box("Instagram").fill("instagram.com/new_page");
  await box("Facebook").fill("http://facebook.com/new_page");
  await save(page);
  await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();

  const visitor = await newVisitor(browser);
  for (const path of [...PAGES, "/products/test-product-1"]) {
    await visitor.goto(path);
    const strip = visitor.getByRole("complementary", { name: "Contact details" });
    await expect(strip, path).toContainText("Newtown • Oldtown • Across Test State");
    await expect(strip.getByRole("link", { name: "+91 98000 11111" }), path).toHaveAttribute(
      "href",
      "tel:+919800011111",
    );
    await expect(strip.getByRole("link", { name: "office@example.org" }), path).toHaveAttribute(
      "href",
      "mailto:office@example.org",
    );
    const foot = visitor.getByRole("contentinfo");
    for (const text of [
      "+91 98000 11111",
      "+91 79222 23333",
      "office@example.org",
      "Shop 9, Lake Street, Harbour Side, Newtown, Test State 400001",
      "8:15 AM to 1:45 PM",
    ])
      await expect(foot, path).toContainText(text);
    const goesTo = (name: string) => foot.getByRole("link", { name, exact: true });
    await expect(goesTo("WhatsApp"), path).toHaveAttribute(
      "href",
      "https://wa.me/919800044444?text=Good%20morning%20%26%20hello",
    );
    await expect(goesTo("Instagram"), path).toHaveAttribute("href", "https://instagram.com/new_page");
    await expect(goesTo("Facebook"), path).toHaveAttribute("href", "https://facebook.com/new_page");
    const text = await sourceOf(visitor, path);
    for (const old of ["919800000001", "98000 00001", "919800000002", "hello@example.com", "Test Road"])
      expect(text, `${path} still says ${old}`).not.toContain(old);
  }

  await visitor.goto("/contact");
  await expect(visitor.getByRole("main")).toContainText("Newtown");
  await expect(visitor.getByRole("button", { name: "Show Google map" })).toBeVisible();
  const [business] = (await visitor.locator('script[type="application/ld+json"]').allTextContents())
    .map((text) => JSON.parse(text))
    .filter((data) => data["@type"].includes("LocalBusiness"));
  expect(business).toMatchObject({
    telephone: "+919800011111",
    email: "office@example.org",
    address: { addressLocality: "Newtown", postalCode: "400001" },
    hasMap: "https://www.google.com/maps?cid=16",
    areaServed: ["Newtown", "Oldtown", "Test State"],
  });
  await visitor.goto("/products/test-product-1");
  await expect(visitor.getByText("We work in Newtown, Oldtown and across Test State.")).toBeVisible();
  await visitor.goto("/privacy");
  await expect(visitor.getByRole("main")).toContainText("office@example.org");
});

test("a new business name appears on every page, and the old one nowhere", async ({ page, browser }) => {
  await prepare(page, { products: [productRow(1)], services: [serviceRow(1)] });
  await page.goto(`${SITE}/sgtadmin/settings`);
  await openSections(page);
  await page.getByLabel("Business name").fill("Harbour Water Works");
  await save(page);
  await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();
  const visitor = await newVisitor(browser);
  for (const path of [...PAGES, "/products/test-product-1", "/services/test-service-1"]) {
    await visitor.goto(path);
    const words = await visitor.locator("body").innerText();
    expect(words, path).toContain("Harbour Water Works");
    expect(words, path).not.toMatch(/Database Water Company|Shubh Global Trade/);
  }
  await expect(
    visitor.getByRole("heading", { level: 2, name: "Why choose Harbour Water Works" }),
  ).toBeVisible();
});

test("a logo from Website Settings shows in the header, the footer, the panel, the login and in Google", async ({
  page,
  browser,
}) => {
  await prepare(page);
  const visitor = await newVisitor(browser);
  /** The picture of the logo in each place, and whether it stands on a white card. */
  const logoIn = async (where: Page, place: string) => {
    const logo = where.locator(place).locator("img").first();
    return {
      src: decodeURIComponent((await logo.getAttribute("src"))!),
      isOnCard:
        (await logo.evaluate((img) => getComputedStyle(img).backgroundColor)) === "rgb(255, 255, 255)",
    };
  };
  await visitor.goto("/");
  expect((await logoIn(visitor, "header")).src).toContain("/images/brand/logo.webp");
  expect(await logoIn(visitor, "footer")).toMatchObject({ isOnCard: false });

  await page.goto(`${SITE}/sgtadmin/settings`);
  await page.getByText("Business Information", { exact: true }).click();
  // The first logo belongs to the website: it can be replaced, not removed.
  await expect(page.getByRole("button", { name: "Remove", exact: true })).toHaveCount(0);
  await page.getByLabel("Replace company logo: choose a file").setInputFiles(PHOTO);
  await expect(page.getByRole("button", { name: "Remove", exact: true })).toHaveCount(1);
  // The white letters of the old logo do not stay beside the new one.
  await expect(page.getByAltText("The logo now")).toHaveCount(1);
  await save(page);
  await expect(page.getByText("Saved. The whole website shows the new details now.")).toBeVisible();

  const UPLOAD = "/storage/v1/object/public/catalog/uploads/";
  for (const path of ["/", "/products", "/contact"]) {
    await visitor.goto(path);
    expect((await logoIn(visitor, "header")).src, path).toContain(UPLOAD);
    const footer = await logoIn(visitor, "footer");
    expect(footer.src, path).toContain(UPLOAD);
    expect(footer.isOnCard, path).toBe(true);
  }
  expect(await sourceOf(visitor, "/")).toMatch(
    /"logo":"[^"]*\/storage\/v1\/object\/public\/catalog\/uploads\//,
  );
  await visitor.goto(`${SITE}/sgtadmin/login`);
  expect((await logoIn(visitor, "main")).src).toContain(UPLOAD);
  await page.goto(`${SITE}/sgtadmin`);
  const panel = page.getByRole("link", { name: /go to the dashboard/ }).locator("img");
  expect(decodeURIComponent((await panel.first().getAttribute("src"))!)).toContain(UPLOAD);

  // A logo with white letters takes the place of the white card.
  await page.goto(`${SITE}/sgtadmin/settings`);
  await page.getByText("Business Information", { exact: true }).click();
  await page.getByLabel("Choose a logo").setInputFiles("public/images/projects/softener-front-view.webp");
  await expect(page.getByAltText("The logo now")).toHaveCount(2);
  await save(page);
  await expect(page.getByText("Saved. The whole website shows the new details now.")).toBeVisible();
  await visitor.goto("/");
  expect(await logoIn(visitor, "footer")).toMatchObject({ isOnCard: false });
  expect((await logoIn(visitor, "footer")).src).not.toBe((await logoIn(visitor, "header")).src);

  // Taken out again, the first logo comes back.
  await page.getByRole("button", { name: "Remove", exact: true }).last().click();
  await page.getByRole("button", { name: "Remove", exact: true }).first().click();
  await save(page);
  await expect(page.getByText("Saved. The whole website shows the new details now.")).toBeVisible();
  await visitor.goto("/");
  expect((await logoIn(visitor, "header")).src).toContain("/images/brand/logo.webp");
  expect((await logoIn(visitor, "footer")).src).toContain("/images/brand/logo-on-dark.webp");
});
