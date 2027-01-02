import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator } from "@playwright/test";
import { savedClients } from "../../src/content/clients";
import { savedFaqs } from "../../src/content/faqs";
import { savedProjects } from "../../src/content/projects";

const PAGES = [
  "/",
  "/products",
  "/products/commercial-ro",
  "/products/industrial-ro",
  "/products/water-softener",
  "/products/residential-ro",
  "/products/pressure-pump",
  "/services",
  "/services/ro-water-purifier-service",
  "/services/industrial-commercial-ro",
  "/services/water-softener-service",
  "/services/pressure-pump-service",
  "/services/amc-contract",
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

test("a product page runs from overview to enquiry, with no compare link", async ({ page }) => {
  await page.goto("/products/industrial-ro");
  await expect(page.locator("main h2")).toHaveText(
    [
      "Product Overview",
      "Key Features",
      "Technical Specifications",
      "Choosing the size",
      "Installation and support",
      "Questions about this product",
      "Why choose Shubh Global Trade",
      "Related products",
      "Ask us about Industrial RO Plants",
    ],
    { useInnerText: true },
  );
  await expect(page.getByText("Compare RO plants")).toHaveCount(0);
  await page.goto("/products/commercial-ro");
  // The photo at the top opens with all photos, the gallery below with the others.
  const enlarge = page.getByRole("button", { name: /^View larger photo/ });
  await expect(enlarge).toHaveCount(2);
  const viewer = page.getByRole("dialog", { name: "Product photo" });
  for (const [index, count] of [
    [0, 3],
    [1, 2],
  ]) {
    await enlarge.nth(index).click();
    await expect(viewer.getByText(`Photo 1 of ${count}`)).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(viewer.getByText(`Photo 2 of ${count}`)).toBeVisible();
    await viewer.getByRole("button", { name: "Zoom" }).click();
    await expect(viewer.getByRole("button", { name: "Zoom" })).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(viewer).toHaveCount(0);
    await expect(enlarge.nth(index)).toBeFocused();
  }
});

test("the jump buttons lead to their part, leave with the page and mark nothing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const headerEnd = async () => {
    const box = (await page.getByRole("banner").boundingBox())!;
    return box.y + box.height;
  };
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 740 });
    for (const [path, label] of [
      ["/products", "Jump to a product"],
      ["/services", "Choose a service"],
      ["/projects", "Jump to a group"],
    ]) {
      await page.goto(path);
      const row = page.getByRole("navigation", { name: label });
      const links = await row.getByRole("link").all();
      expect(links.length, path).toBeGreaterThan(1);
      for (const link of links) {
        await link.click();
        const part = page.locator((await link.getAttribute("href"))!.replace(/^[^#]*/, ""));
        await expect(part).toBeInViewport();
        // The header, which stays, does not cover the start of the part.
        expect((await part.boundingBox())!.y, `${path} at ${width}px`).toBeGreaterThanOrEqual(
          await headerEnd(),
        );
      }
      // The owner does not want the row to follow or to show where you are.
      await expect(row).not.toBeInViewport();
      await expect(row.locator("[aria-current]")).toHaveCount(0);
    }
  }
});

test("only the pictures on the first screen of a list are loaded early", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  /* Project photos stand two beside each other. */
  for (const [path, early] of [
    ["/products", 1],
    ["/services", 1],
    ["/projects", 2],
  ] as const) {
    await page.goto(path);
    const pictures = await page
      .locator("main img")
      .evaluateAll((all: HTMLImageElement[]) =>
        all.map(({ loading, fetchPriority }) => [loading, fetchPriority]),
      );
    expect(pictures.length, path).toBeGreaterThan(3);
    for (const [index, picture] of pictures.entries())
      expect(picture, `${path}, picture ${index + 1}`).toEqual(
        index < early ? ["auto", "high"] : ["lazy", "auto"],
      );
  }
  // The picture beside the words on Contact is not there on a phone, so a phone does not load it.
  const loaded: string[] = [];
  page.on("request", (request) => loaded.push(request.url()));
  await page.goto("/contact", { waitUntil: "networkidle" });
  expect(loaded.filter((url) => url.includes("phone-enquiry-office-desk"))).toEqual([]);
});

test("the tall photos of the industries wait until their list is reached", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const loaded = new Set<string>();
  page.on("request", (request) => {
    const file = /images%2Findustries%2F([\w-]+)/.exec(request.url())?.[1];
    if (file) loaded.add(file);
  });
  await page.goto("/");
  const industries = page.getByRole("region", { name: "Industries we serve" });
  await industries.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  expect(loaded.size).toBe(1);
  await industries.locator("summary").nth(2).hover();
  await expect.poll(() => loaded.size).toBe(6);
});

test("homepage names its products and services and leads to all of them", async ({ page }) => {
  await page.goto("/");
  const products = page.getByRole("region", { name: "Our products" });
  await expect(products.getByRole("listitem")).toHaveCount(3);
  const services = page.getByRole("region", { name: "Our services" });
  await expect(services.getByRole("heading", { level: 3 })).toHaveCount(5);
  await expect(services.getByRole("link", { name: "View all services" })).toHaveAttribute(
    "href",
    "/services",
  );
  await products.getByRole("link", { name: "View all products" }).click();
  await expect(page).toHaveURL(/\/products$/);
});

test("a product or service shows its main photo everywhere", async ({ page }) => {
  /** The file behind a picture, whatever the size it is shown in. */
  const fileOf = async (part: Locator) => {
    const src = await part.locator("img").first().getAttribute("src");
    return new URL(src ?? "", "http://localhost").searchParams.get("url");
  };
  for (const [region, list] of [
    ["Our products", "/products"],
    ["Our services", "/services"],
  ]) {
    await page.goto("/");
    const cards = page.getByRole("region", { name: region }).getByRole("listitem");
    const shown: { name: string; file: string | null }[] = [];
    for (const card of await cards.all())
      shown.push({ name: await card.getByRole("heading").innerText(), file: await fileOf(card) });
    expect(shown.length).toBeGreaterThan(2);
    for (const { name, file } of shown) {
      await page.goto(list);
      const entry = page
        .getByRole("article")
        .filter({ has: page.getByRole("heading", { name, exact: true }) });
      expect(await fileOf(entry), `${name} on ${list}`).toBe(file);
      await entry.getByRole("link", { name, exact: true }).click();
      await expect(page.getByRole("heading", { level: 1, name, exact: true })).toBeVisible();
      expect(await fileOf(page.getByRole("main")), `${name} on its own page`).toBe(file);
    }
  }
});

test("Enquire now opens the form with that product or service chosen", async ({ page }) => {
  const choice = page.getByLabel("What do you need?");
  const cases = [
    ["/", "Enquire now about Industrial RO Plants", "Industrial RO Plants"],
    ["/", "Enquire now about Pressure Pump Sales & Service", "Pressure Pump Sales & Service"],
    ["/products", "Enquire now about Residential RO Systems", "Residential RO Systems"],
    [
      "/services",
      "Enquire now about Industrial & Commercial RO Sales & Service",
      "Industrial & Commercial RO Sales & Service",
    ],
    ["/products/water-softener", "Enquire now about Water Softening Plants", "Water Softening Plants"],
  ];
  for (const [path, button, item] of cases) {
    await page.goto(path);
    await page.getByRole("link", { name: button, exact: true }).first().click();
    await expect(choice, `${path} ${button}`).toHaveValue(item);
    // The form opens in a window, over the page the visitor was on.
    await expect(page.getByRole("dialog", { name: "Request a quote" })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(path);
  }
  // The rest of a card opens the details, not the form.
  await page.goto("/");
  // "force": the details link lies over the heading, which is the point of the test.
  const heading = page.getByRole("heading", { name: "Commercial RO Systems", level: 3 }).first();
  await heading.click({ force: true });
  await expect(page).toHaveURL(/\/products\/commercial-ro$/);
});

test("the quote window keeps what was typed when another product is chosen", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Enquire now about Commercial RO Systems" }).first().click();
  await page.getByLabel("Name", { exact: true }).fill("Asha Patel");
  await page.getByLabel("Phone number").fill("98765 43210");
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("link", { name: "Enquire now about Water Softening Plants" }).first().click();
  await expect(page.getByLabel("What do you need?")).toHaveValue("Water Softening Plants");
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Asha Patel");
  await expect(page.getByLabel("Phone number")).toHaveValue("98765 43210");
});

test("homepage sections come in the agreed order", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main h2")).toHaveText([
    "Our products",
    "Our services",
    "Industries we serve",
    "Our work",
    "Our Clients",
    "Why choose us",
    "How an installation works",
    "Questions about RO plants and water softeners",
    "Get a quote for your water system",
  ]);
});

test("product and service cards are equally large, and a short last row stands in the middle", async ({
  page,
}) => {
  for (const [width, inRow] of [
    [768, 2],
    [1024, 3],
    [1440, 3],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const shapes = new Set<string>();
    for (const [name, count] of [
      ["Our products", 3],
      ["Our services", 5],
    ] as const) {
      const list = page.getByRole("region", { name }).locator("ul:has(h3)");
      const boxes = await list.locator("> li").evaluateAll((all) =>
        all.map((card) => {
          const { left, right, top, height } = card.getBoundingClientRect();
          const of = (part: Element) => part.getBoundingClientRect();
          const buttons = [...card.querySelectorAll("a, button")].slice(-2).map(of);
          const photo = of(card.querySelector("img")!);
          const sentence = [...card.querySelectorAll("p")].at(-1)!;
          // The same room under the name and under the buttons, however long the name and the sentence are.
          const underName = of(sentence).top - of(sentence.previousElementSibling!).bottom;
          const underButtons = top + height - buttons[0].bottom;
          const widths = buttons.map((button) => button.width);
          const shape = [right - left, photo.height, underName, underButtons, ...widths];
          return {
            left,
            right,
            top: Math.round(top),
            height: Math.round(height),
            shape: shape.map(Math.round).join(" "),
            lines: new Set(buttons.map((button) => Math.round(button.top))).size,
          };
        }),
      );
      expect(boxes, name).toHaveLength(count);
      for (const box of boxes) shapes.add(box.shape);
      expect(new Set(boxes.map((box) => box.height)).size, `${name}: one height at ${width}`).toBe(1);
      expect(boxes.filter((box) => box.top === boxes[0].top)).toHaveLength(inRow);
      expect(new Set(boxes.map((box) => box.lines)), `buttons side by side at ${width}`).toEqual(
        new Set([1]),
      );
      const last = boxes.filter((box) => box.top === boxes.at(-1)!.top);
      const whole = (await list.boundingBox())!;
      const middle = (last[0].left + last.at(-1)!.right) / 2;
      expect(Math.abs(middle - whole.x - whole.width / 2), `middle at ${width}`).toBeLessThan(2);
    }
    expect([...shapes], `both sections alike at ${width}`).toHaveLength(1);
  }
});

test("a service card rises under the pointer, but not when movement is not wanted", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const services = page.getByRole("region", { name: "Our services" });
    await expect(services).toHaveCSS("background-color", "rgb(7, 59, 112)");
    const card = services.getByRole("article").first();
    await card.hover();
    const moves = reducedMotion === "no-preference";
    await expect(card).toHaveCSS("translate", moves ? "0px -4px" : "none");
    await expect(card.locator("img")).toHaveCSS("scale", moves ? "1.03" : "none");
  }
});

test("the line at the top stays one low row with everything in it", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const strip = page.getByRole("complementary", { name: "Contact details" });
    expect((await strip.boundingBox())!.height, `${width}`).toBe(40);
    await expect(strip.getByText(/across gujarat/i).filter({ visible: true })).toHaveText(
      width < 1024 ? "Serving across Gujarat" : "Ahmedabad • Gandhinagar • Across Gujarat",
    );
    const cut = await strip
      .locator(".truncate")
      .evaluateAll((all) => all.some((text) => text.scrollWidth > text.clientWidth + 1));
    expect(cut, `words cut off at ${width}`).toBe(false);
    const links = strip.getByRole("link");
    // On a phone only the place and two small icons, as the owner asked on 31 December 2026.
    await expect(links).toHaveCount(width < 768 ? 2 : 5);
    if (width < 768) {
      await expect(strip).not.toContainText("GeM");
      await expect(links.first()).toHaveAccessibleName("Instagram");
      await expect(links.last()).toHaveAccessibleName("Facebook");
    } else await expect(links.first()).toHaveAccessibleName("Call +91 98988 17740");
  }
  const instagram = page
    .getByRole("complementary")
    .getByRole("link", { name: "Instagram" })
    .filter({ visible: true });
  await expect(instagram.getByText("Instagram")).toBeHidden();
  await instagram.hover();
  await expect(instagram.getByText("Instagram")).toBeVisible();
});

test("four trust points sit under the hero, two by two on phones", async ({ page }) => {
  const points = [
    ["500+", "Clients Served"],
    ["15+ Years", "Industry Experience"],
    ["GeM Registered", "Seller, ISO Certified"],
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
    // Low on a phone: the owner found the large one too big.
    if (width < 768) {
      const strip = page.getByRole("region", { name: "Key facts" });
      expect((await strip.boundingBox())!.height).toBeLessThan(180);
    }
  }
});

test("the hero shows the whole machine at every width, with nothing drawn over it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const frame = page.locator(".hero-fill");
    const box = (await frame.boundingBox())!;
    // The machine fills 14 to 88% of the photo from side to side: a frame that is not narrower than 5:3 keeps it whole.
    expect(box.width / box.height, `shape at ${width}`).toBeGreaterThanOrEqual(1.66);
    expect(box.width / box.height, `shape at ${width}`).toBeLessThanOrEqual(2.06);
    expect(box.x + box.width, `right edge at ${width}`).toBeLessThanOrEqual(width + 1);
    // On phones and tablets it stands in line with the words, with room above it and below it.
    if (width < 1024) {
      const words = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
      const buttons = (await page
        .locator("main")
        .getByRole("link", { name: "Request a quote" })
        .first()
        .boundingBox())!;
      const strip = page.getByRole("region", { name: "Key facts" });
      const value = (await strip.getByText("500+").boundingBox())!;
      expect(Math.abs(box.x - words.x), `left side at ${width}`).toBeLessThan(1);
      expect(Math.abs(width - box.x - box.width - box.x), `both sides at ${width}`).toBeLessThan(1);
      expect(box.y - buttons.y - buttons.height, `above it at ${width}`).toBeGreaterThanOrEqual(12);
      expect(value.y - box.y - box.height, `below it at ${width}`).toBeGreaterThanOrEqual(16);
    }
    // Beside the words from 1024, below them before that.
    const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    if (width >= 1024) expect(box.x).toBeGreaterThan(heading.x + heading.width - 1);
    else expect(box.y).toBeGreaterThan(heading.y);
    await expect(frame.locator(":scope > *")).toHaveCount(1);
    await expect(frame.getByRole("img")).toHaveAttribute("fetchpriority", "high");
  }
});

test("industries and questions open and close, by mouse and keyboard", async ({ page }) => {
  await page.goto("/");
  const industries = page.getByRole("region", { name: "Industries we serve" });
  // Both lists start closed.
  await expect(industries.locator("details[open]")).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: "Questions about RO plants" }).locator("details[open]"),
  ).toHaveCount(0);
  await industries.getByRole("heading", { name: "Industry and manufacturing" }).click();
  await expect(industries.getByText("RO plants supply water")).toBeVisible();
  await industries.getByRole("heading", { name: "Homes and apartments" }).click();
  await expect(industries.getByText("RO plants supply water")).toBeHidden();
  await expect(industries.getByRole("link", { name: "Residential RO Systems", exact: true })).toBeVisible();
  await expect(industries.locator("details[open]")).toHaveCount(1);
  await expect(industries.getByRole("img", { name: /at a table with a jug of water/ })).toBeVisible();
  // Pressing the open one again closes it.
  await industries.getByRole("heading", { name: "Homes and apartments" }).click();
  await expect(industries.locator("details[open]")).toHaveCount(0);
  await industries.getByRole("heading", { name: "Homes and apartments" }).click();
  await industries.getByRole("link", { name: "Enquire now about Residential RO Systems" }).click();
  await expect(page.getByLabel("What do you need?")).toHaveValue("Residential RO Systems");

  await page.goto("/");
  const faq = page.getByRole("region", { name: "Questions about RO plants" });
  await expect(faq.locator("details")).toHaveCount(7);
  await faq.locator("summary").first().click();
  await expect(faq.getByText("For drinking water, usually an RO system.")).toBeVisible();
  await faq.locator("summary", { hasText: "Is there a warranty?" }).focus();
  await page.keyboard.press("Enter");
  await expect(faq.getByText("Warranty is available and depends on the product.")).toBeVisible();
  // One question is open at a time, and pressing it again closes it.
  await expect(faq.getByText("For drinking water, usually an RO system.")).toBeHidden();
  await expect(faq.locator("details[open]")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(faq.getByText("Warranty is available and depends on the product.")).toBeHidden();
  await expect(faq.locator("details[open]")).toHaveCount(0);

  // On a phone the pressed question stays under the finger while the one above it closes.
  await page.setViewportSize({ width: 390, height: 664 });
  await faq.locator("summary").first().click();
  await expect(faq.getByText("We can test your water for hardness first.")).toBeVisible();
  await page.waitForTimeout(400);
  const second = faq.locator("summary").nth(1);
  await second.evaluate((row) => window.scrollBy(0, row.getBoundingClientRect().top - 120));
  const before = (await second.boundingBox())!.y;
  await second.click();
  await expect(faq.getByText("We can test your water for hardness first.")).toBeHidden();
  await page.waitForTimeout(400);
  expect(Math.abs((await second.boundingBox())!.y - before)).toBeLessThan(4);

  // In the list of places the rows above stay open on a phone.
  await page.setViewportSize({ width: 390, height: 844 });
  await industries.getByRole("heading", { name: "Offices and shops" }).click();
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
      for (const client of savedClients) {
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
  await expect(page.getByRole("button", { name: /View larger photo/ })).toHaveCount(savedProjects.length);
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

test("the menu marks the page you are on, turns other names blue under the pointer, and has no lines", async ({
  page,
}) => {
  const NAVY = "rgb(2, 54, 107)";
  const BLUE = "rgb(10, 86, 164)";
  const ground = (name: Locator) =>
    name.evaluate((element) => getComputedStyle(element, "::before").backgroundColor);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/services");
  const menu = page.getByRole("navigation", { name: "Main", exact: true });
  await expect(menu.getByRole("link", { name: "Services" })).toHaveAttribute("aria-current", "page");
  // Not by colour of the words alone: only this name stands on a pale ground.
  await expect(menu.locator("[aria-current]")).toHaveCount(1);
  await expect(menu.getByText("Services")).toHaveCSS("color", BLUE);
  expect(await ground(menu.getByText("Services"))).toBe("rgb(238, 244, 249)");

  const name = menu.getByText("Products");
  expect(await ground(name)).toBe("rgba(0, 0, 0, 0)");
  const box = (await name.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y - 14);
  await expect(name).toHaveCSS("color", NAVY);
  await name.hover();
  await expect(name).toHaveCSS("color", BLUE);
  for (const link of await menu.getByRole("link").all()) {
    expect(await link.evaluate((element) => getComputedStyle(element, "::after").content)).toBe("none");
    for (const part of [link, link.locator("span")])
      await expect(part).toHaveCSS("text-decoration-line", "none");
  }
});

test("blocks rise into place when reached, also after a page change", async ({ page }) => {
  const waiting = page.locator('[data-reveal="waiting"]');
  const heading = page.getByRole("heading", { level: 1 });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(waiting.first()).toBeAttached();
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "About" })
    .click();
  await expect(page).toHaveURL("/about");
  await expect(heading).toHaveCount(1);
  await expect(waiting.first()).toBeAttached();
  const last = page.locator("[data-reveal]").last();
  await last.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 600);
  await expect(last).toHaveAttribute("data-reveal", "shown");
  await expect(last).toHaveCSS("opacity", "1");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-reveal]").first()).toBeAttached();
  await expect(waiting).toHaveCount(0);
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

test("the questions page shows every question, the homepage the first seven", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "View all questions" }).click();
  await expect(page).toHaveURL(/\/faqs$/);
  const rows = page.locator("main details");
  await expect(rows).toHaveCount(savedFaqs.length);
  await expect(page.locator("main details[open]")).toHaveCount(0);
  await page.getByRole("heading", { name: "Is softened water safe to drink?" }).click();
  await expect(page.getByText("It does not make unsafe water drinkable.")).toBeVisible();
});

test("structured data is valid, true and matches the page", async ({ request }) => {
  const dataOf = async (path: string) => {
    const html = await (await request.get(path)).text();
    return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((match) =>
      JSON.parse(match[1]),
    );
  };
  const typesOf = async (path: string) =>
    (await dataOf(path)).map((data) => [data["@type"]].flat().join("+"));
  expect(await typesOf("/")).toEqual(["Organization+LocalBusiness", "WebSite"]);
  expect(await typesOf("/products")).toEqual(["ItemList", "BreadcrumbList"]);
  expect(await typesOf("/services")).toEqual(["ItemList", "BreadcrumbList"]);
  expect(await typesOf("/services/pressure-pump-service")).toEqual(["Service", "BreadcrumbList"]);
  // Without a price Google calls a product invalid, so there is none.
  expect(await typesOf("/ahmedabad")).toEqual(["Organization+LocalBusiness", "BreadcrumbList"]);
  expect(await typesOf("/products/commercial-ro")).toEqual(["BreadcrumbList"]);
  const [faqs] = await dataOf("/faqs");
  expect(faqs.mainEntity).toHaveLength(savedFaqs.length);
  for (const path of PAGES) {
    expect(JSON.stringify(await dataOf(path)), path).not.toMatch(/rating|review|certif/i);
  }
});

test("a shared product shows its own photo, as a JPEG for apps that cannot read WebP", async ({
  request,
}) => {
  const html = await (await request.get("/products/water-softener")).text();
  const address = /property="og:image" content="([^"]+)"/.exec(html)![1].replaceAll("&amp;", "&");
  expect(address).toContain("water-softener-plant-blue-vessels.webp");
  const { pathname, search } = new URL(address);
  const picture = await request.get(pathname + search, { headers: { Accept: "*/*" } });
  expect(picture.status()).toBe(200);
  expect(picture.headers()["content-type"]).toBe("image/jpeg");
  expect(await (await request.get("/about")).text()).toContain("/images/brand/share.jpg");
});

test("every page has what Google shows: words, one heading, a picture and alt texts", async ({ page }) => {
  const seen = { titles: new Set<string>(), texts: new Set<string>() };
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const head = await page.evaluate(() => {
      const meta = (name: string) =>
        document.querySelector<HTMLMetaElement>(`meta[name="${name}"], meta[property="${name}"]`)?.content ??
        "";
      return {
        title: document.title,
        text: meta("description"),
        canonical: new URL(document.querySelector<HTMLLinkElement>("link[rel=canonical]")!.href).pathname,
        picture: meta("og:image"),
        pictureAlt: meta("og:image:alt"),
        headings: document.querySelectorAll("h1").length,
        withoutAlt: document.querySelectorAll("img:not([alt])").length,
      };
    });
    expect(head, path).toMatchObject({ canonical: path, headings: 1, withoutAlt: 0 });
    for (const value of [head.title, head.text, head.picture, head.pictureAlt])
      expect(value, path).not.toBe("");
    expect(head.title.length, path).toBeLessThanOrEqual(70);
    expect(head.text.length, path).toBeLessThanOrEqual(170);
    seen.titles.add(head.title);
    seen.texts.add(head.text);
  }
  expect([seen.titles.size, seen.texts.size]).toEqual([PAGES.length, PAGES.length]);
  await page.goto("/");
  for (const name of ["products", "services"]) {
    const cards = page.locator(`section[aria-labelledby="${name}-heading"] li img`);
    for (const picture of await cards.all()) await expect(picture).toHaveAttribute("alt", /\w+ \w+/);
  }
});

test("old addresses, sitemap, robots and 404", async ({ request }) => {
  const redirectOf = async (path: string) => {
    const response = await request.get(path, { maxRedirects: 0 });
    return [response.status(), response.headers().location?.split("?")[0]];
  };
  const www = await request.get("/about", { maxRedirects: 0, headers: { host: "www.shubhglobaltrade.com" } });
  expect([www.status(), www.headers().location]).toEqual([308, "https://shubhglobaltrade.com/about"]);
  expect(await redirectOf("/product/commercial-ro")).toEqual([308, "/products/commercial-ro"]);
  expect(await redirectOf("/product/domestic-ro")).toEqual([308, "/products/residential-ro"]);
  expect(await redirectOf("/product/no-longer-sold")).toEqual([308, "/products"]);
  expect(await redirectOf("/testimonials")).toEqual([308, "/projects"]);
  expect(await redirectOf("/products?category=water-softener")).toEqual([308, "/products/water-softener"]);
  expect(await redirectOf("/products?category=pressure-pump")).toEqual([308, "/products/pressure-pump"]);
  expect((await request.get("/products/no-longer-sold")).status()).toBe(404);
  expect((await request.get("/does-not-exist")).status()).toBe(404);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(PAGES.length);
  expect(sitemap).toContain("<image:loc>");
  expect(sitemap).not.toContain("admin");
  expect(await (await request.get("/robots.txt")).text()).not.toContain("admin");
});

test("every page that was light all the way down has one dark section", async ({ page }) => {
  for (const [path, name] of [
    ["/products/industrial-ro", "Key Features"],
    ["/services/industrial-commercial-ro", "What we do"],
    ["/about", "Our mission"],
    ["/faqs", "Still have a question?"],
    ["/contact", "See our shop on the map"],
    ["/ahmedabad", "Narmada water or borewell water?"],
    ["/gandhinagar", "What the groundwater is like"],
  ]) {
    await page.goto(path);
    const dark = page.locator("main .bg-navy-services");
    await expect(dark, path).toHaveCount(1);
    await expect(dark.getByRole("heading", { name })).toHaveCSS("color", "rgb(255, 255, 255)");
  }
  // The Products page stays light: the owner tried a dark part there and asked to take it out.
  for (const [path, count] of [
    ["/products", 0],
    ["/projects", 1],
  ] as const) {
    await page.goto(path);
    await expect(page.locator("main .bg-navy-services"), path).toHaveCount(count);
  }
});

test("on a phone held sideways the header and the Call bar leave most of the screen free", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto("/");
  const header = (await page.getByRole("banner").boundingBox())!;
  const bar = (await page.getByRole("navigation", { name: "Call or message us" }).boundingBox())!;
  expect(header.height + bar.height).toBeLessThan(375 * 0.3);
});

test("related products are cards of one size, however many there are", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const widths = new Set<number>();
  for (const path of ["/products/industrial-ro", "/services/ro-water-purifier-service"]) {
    await page.goto(path);
    const cards = page.getByRole("navigation", { name: "Related products" }).getByRole("link");
    for (const card of await cards.all()) widths.add(Math.round((await card.boundingBox())!.width));
  }
  expect([...widths]).toEqual([408]);
});

test("the Products page ends with what visitors see, each leading to the product that usually helps", async ({
  page,
}) => {
  await page.goto("/products");
  const signs = page.getByRole("region", { name: "Not sure which one you need?" });
  await expect(signs.getByRole("link")).toHaveCount(5);
  await expect(signs.getByRole("link").first()).toHaveAttribute("href", "/products/water-softener");
  await expect(signs).toContainText("A water test decides.");
  await signs.getByRole("link", { name: /^Weak flow in the shower/ }).click();
  await expect(page).toHaveURL(/\/products\/pressure-pump$/);
});

test("the Products page shows every product in the same way", async ({ page }) => {
  // Parts that still rise into place would be measured in the wrong place.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/products");
  const sheets = page.locator("main article");
  await expect(sheets).toHaveCount(5);
  // Each name is a heading of the page, and nothing stands between the products.
  const names = await sheets.getByRole("heading", { level: 2 }).allTextContents();
  expect(names).toHaveLength(5);
  await expect(page.locator("main").getByRole("heading", { level: 3 })).toHaveCount(0);
  await expect(page.getByText("These figures are a guide")).toHaveCount(0);
  const boxes = await sheets.evaluateAll((all) =>
    all.map((sheet) => {
      const { top, bottom } = sheet.getBoundingClientRect();
      const { width, height } = sheet.querySelector("a")!.getBoundingClientRect();
      return { top, bottom, photo: [Math.round(width), Math.round(height)].join(" x ") };
    }),
  );
  expect(new Set(boxes.map(({ photo }) => photo)).size).toBe(1);
  const gaps = boxes.slice(1).map(({ top }, index) => Math.round(top - boxes[index].bottom));
  expect(new Set(gaps).size, gaps.join(", ")).toBe(1);
  // The note about figures stands under figures only.
  await page.goto("/products/water-softener");
  await expect(page.getByText("These figures are a guide")).toHaveCount(1);
  await page.goto("/products/pressure-pump");
  await expect(page.getByText("These figures are a guide")).toHaveCount(0);
});
