import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { clients } from "../../src/content/clients";
import { projectCount } from "../../src/content/projects";

const PAGES = [
  "/",
  "/products",
  "/products/commercial-ro",
  "/products/industrial-ro",
  "/products/water-softener",
  "/products/residential-ro",
  "/services",
  "/services/ro-water-purifier-service",
  "/services/industrial-commercial-ro",
  "/services/water-softener-service",
  "/services/pressure-pump-service",
  "/projects",
  "/about",
  "/contact",
  "/request-a-quote",
  "/privacy",
];
const WIDTHS = [360, 768, 1280];

test("every page: heading, metadata, layout, console and accessibility", async ({ page }) => {
  test.setTimeout(240_000);
  const problems: string[] = [];
  page.on(
    "console",
    (message) => message.type() === "error" && problems.push(`${page.url()}: ${message.text()}`),
  );
  page.on("pageerror", (error) => problems.push(`${page.url()}: ${error.message}`));
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of PAGES) {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      expect((await page.goto(path))?.status(), path).toBe(200);
      await expect(page.locator("h1"), path).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
    titles.add(await page.title());
    descriptions.add((await page.locator('meta[name="description"]').getAttribute("content")) ?? "");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonical!).pathname).toBe(path);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map((violation) => `${violation.id}: ${violation.nodes[0].html}`),
      path,
    ).toEqual([]);
  }
  expect(titles.size).toBe(PAGES.length);
  expect(descriptions.size).toBe(PAGES.length);
  expect(problems).toEqual([]);
});

test("pages make no commitments about warranty, time or price", async ({ request }) => {
  const promise =
    /guarantee|same.day|no hidden|upfront quote|24\/7|\d+[ -]years?\W+warranty|warranty\W+(?:of|is)?\s*\d|installation takes/i;
  for (const path of PAGES) {
    const html = await (await request.get(path)).text();
    expect(html.match(promise)?.[0], path).toBeUndefined();
  }
});

test("homepage names its products and services and leads to all of them", async ({ page }) => {
  await page.goto("/");
  const products = page.getByRole("region", { name: "Our products" });
  await expect(products.getByRole("listitem")).toHaveCount(3);
  const services = page.getByRole("region", { name: "Our services" });
  await expect(services.getByRole("heading", { level: 3 })).toHaveCount(4);
  await expect(services.getByRole("link", { name: "View all services" })).toHaveAttribute(
    "href",
    "/services",
  );
  await products.getByRole("link", { name: "View all products" }).click();
  await expect(page).toHaveURL(/\/products$/);
});

test("Enquire now opens the form with that product or service chosen", async ({ page }) => {
  const choice = page.getByLabel("What do you need?");
  const cases = [
    ["/", "Enquire now about Industrial RO Plants", "Industrial RO Plants"],
    ["/", "Enquire now about Pressure Pump Sales & Service", "Pressure Pump Sales & Service"],
    ["/products", "Enquire now about Residential RO Systems", "Residential RO Systems"],
    ["/services", "Enquire now about Industrial & Commercial RO", "Industrial & Commercial RO"],
    ["/products/water-softener", "Enquire now about Water Softening Plants", "Water Softening Plants"],
  ];
  for (const [path, button, item] of cases) {
    await page.goto(path);
    await page.getByRole("link", { name: button, exact: true }).first().click();
    await expect(choice, `${path} ${button}`).toHaveValue(item);
  }
  // The rest of a card opens the details, not the form.
  await page.goto("/");
  // "force": the details link lies over the heading, which is the point of the test.
  const heading = page.getByRole("heading", { name: "Commercial RO Systems", level: 3 }).first();
  await heading.click({ force: true });
  await expect(page).toHaveURL(/\/products\/commercial-ro$/);
});

test("homepage sections come in the agreed order", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main h2")).toHaveText([
    "Our products",
    "Our services",
    "Industries we serve",
    "Completed projects",
    "Our Clients",
    "Why choose us",
    "How an installation works",
    "Questions about RO plants and water softeners",
    "Get a quote for your water system",
  ]);
});

test("four trust points sit under the hero, two by two on phones", async ({ page }) => {
  const points = [
    ["500+", "Clients Served"],
    ["15+ Years", "Industry Experience"],
    ["ISO Certified", "Commitment to Quality"],
    ["Reliable", "After-Sales Support"],
  ];
  for (const [width, perRow] of [
    [360, 2],
    [768, 4],
    [1280, 4],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const items = page.getByRole("region", { name: "Key facts" }).getByRole("listitem");
    await expect(items).toHaveCount(4);
    for (const [index, words] of points.entries()) {
      for (const text of words) await expect(items.nth(index)).toContainText(text);
    }
    const tops = await items.evaluateAll((all) => all.map((item) => item.getBoundingClientRect().top));
    expect(tops.filter((top) => Math.abs(top - tops[0]) < 2)).toHaveLength(perRow);
  }
});

test("labels on the hero photo stay readable and inside the photo", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 360, 390, 640, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const photo = (await page.locator(".hero-fill").boundingBox())!;
    const caption = (await page.locator("figcaption").first().boundingBox())!;
    const labels = await page.locator("[data-photo-label]").all();
    expect(labels).toHaveLength(2);
    for (const label of labels) {
      const box = (await label.boundingBox())!;
      const size = await label.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
      expect(size, `text size at ${width}`).toBeGreaterThanOrEqual(15);
      expect(box.x, `left edge at ${width}`).toBeGreaterThan(photo.x);
      expect(box.x + box.width, `right edge at ${width}`).toBeLessThan(photo.x + photo.width);
      expect(box.y, `top edge at ${width}`).toBeGreaterThan(photo.y);
      const isClearOfCaption = box.y + box.height < caption.y || box.x > caption.x + caption.width;
      expect(isClearOfCaption, `clear of the caption at ${width}`).toBe(true);
    }
  }
});

test("industries and questions open and close, by mouse and keyboard", async ({ page }) => {
  await page.goto("/");
  const industries = page.getByRole("region", { name: "Industries we serve" });
  await expect(industries.getByText("RO plants supply water")).toBeVisible();
  await industries.getByRole("heading", { name: "Homes and apartments" }).click();
  await expect(industries.getByText("RO plants supply water")).toBeHidden();
  await expect(industries.getByRole("link", { name: "Residential RO Systems", exact: true })).toBeVisible();
  await expect(industries.locator("details[open]")).toHaveCount(1);
  await expect(industries.getByRole("img", { name: /below a kitchen sink/ })).toBeVisible();
  // Pressing the open one again keeps it open, so the photo always has its text beside it.
  await industries.getByRole("heading", { name: "Homes and apartments" }).click();
  await expect(industries.getByText("The form opens with Residential RO Systems.")).toBeVisible();
  await industries.getByRole("link", { name: "Enquire now about Residential RO Systems" }).click();
  await expect(page.getByLabel("What do you need?")).toHaveValue("Residential RO Systems");

  await page.goto("/");
  const faq = page.getByRole("region", { name: "Questions about RO plants" });
  await expect(faq.locator("details")).toHaveCount(7);
  await faq.locator("summary", { hasText: "Is there a warranty?" }).focus();
  await page.keyboard.press("Enter");
  await expect(faq.getByText("Warranty is available and depends on the product. Ask")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(faq.getByText("Warranty is available and depends on the product. Ask")).toBeHidden();

  // On a phone the rows above stay open, so the page does not jump.
  await page.setViewportSize({ width: 390, height: 844 });
  await industries.getByRole("heading", { name: "Schools and colleges" }).click();
  await expect(industries.locator("details[open]")).toHaveCount(2);
});

test("no broken links or images", async ({ page, request }) => {
  test.setTimeout(120_000);
  const links = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const href of await page
      .locator("a[href^='/']")
      .evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) {
      links.add(href);
    }
    for (const src of await page
      .locator("main img")
      .evaluateAll((all) => all.map((img) => (img as HTMLImageElement).src))) {
      links.add(src);
    }
  }
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
});

test("all nine clients are visible with their names", async ({ page }) => {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/about"]) {
      await page.goto(path);
      const section = page.getByRole("region", { name: "Our Clients" });
      await section.scrollIntoViewIfNeeded();
      await expect(section.getByRole("listitem")).toHaveCount(9);
      for (const client of clients) {
        await expect(section.getByText(client.name, { exact: true })).toBeVisible();
        const logo = section.getByAltText(`${client.name} logo`);
        await logo.scrollIntoViewIfNeeded();
        await expect
          .poll(() => logo.evaluate((img) => (img as HTMLImageElement).naturalWidth))
          .toBeGreaterThan(0);
      }
    }
  }
});

test("menu works on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const button = page.getByRole("button", { name: "Open menu" });
  await button.click();
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
  await expect(button).toBeFocused();
  await button.click();
  await page.locator("#mobile-menu").getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
});

test("project photos open, move and close by keyboard", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.getByRole("button", { name: /View larger photo/ })).toHaveCount(projectCount);
  const first = page.getByRole("button", { name: /View larger photo/ }).first();
  await first.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Photo 1 of 2")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("Photo 2 of 2")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

// Skipped while the size finder is off the site. Put it back together with <CapacitySection />.
test.skip("capacity slider updates the matches and fills in the quote form", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Water you need per hour" });
  await expect(slider).toHaveAttribute("aria-valuetext", "250 litres per hour");
  await expect(page.getByText("2 system types cover 250 LPH")).toBeVisible();
  await page.getByRole("button", { name: "Larger size" }).click();
  await expect(slider).toHaveAttribute("aria-valuetext", "500 litres per hour");
  await page.getByRole("button", { name: "Smaller size" }).click();
  await expect(slider).toHaveAttribute("aria-valuetext", "250 litres per hour");
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(page.getByText("1 system type covers 10 LPH")).toBeVisible();
  await page.getByRole("link", { name: "Enquire about 10 LPH" }).click();
  await expect(page).toHaveURL(/item=residential-ro&capacity=10$/);
  await expect(page.getByLabel("What do you need?")).toHaveValue("Residential RO Systems");
  await expect(page.getByLabel("Size or capacity")).toHaveValue("10 LPH");
});

test("everything is readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "How an installation works" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Industrial RO Plants", level: 3 })).toBeVisible();
  await expect(page.locator('[data-animate="waiting"]')).toHaveCount(0);
  await context.close();
});

test("drawings run on scroll, and are simply finished under reduced motion", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-animate="waiting"]').first()).toBeAttached();
  const process = page.getByRole("region", { name: "How an installation works" });
  await process.getByRole("heading", { name: "Installation", exact: true }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 500);
  await expect(process).toHaveAttribute("data-animate", "shown");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-animate="waiting"]')).toHaveCount(0);
});

test("old addresses, sitemap, robots and 404", async ({ request }) => {
  const redirectOf = async (path: string) => {
    const response = await request.get(path, { maxRedirects: 0 });
    return [response.status(), response.headers().location?.split("?")[0]];
  };
  expect(await redirectOf("/product/commercial-ro")).toEqual([308, "/products/commercial-ro"]);
  expect(await redirectOf("/product/domestic-ro")).toEqual([308, "/products/residential-ro"]);
  expect(await redirectOf("/product/stp-etp")).toEqual([307, "/products"]);
  expect(await redirectOf("/products?category=water-softener")).toEqual([308, "/products/water-softener"]);
  expect(await redirectOf("/products?category=pressure-pump")).toEqual([
    308,
    "/services/pressure-pump-service",
  ]);
  expect((await request.get("/products/stp-etp-maintenance")).status()).toBe(404);
  expect((await request.get("/does-not-exist")).status()).toBe(404);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(PAGES.length);
  expect(sitemap).not.toContain("stp-etp");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
});
