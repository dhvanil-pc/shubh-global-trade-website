import { expect, test, type Page } from "@playwright/test";
import {
  addressesOf,
  emptyHands,
  faqRow,
  fillWebsite,
  modelRow,
  newVisitor,
  postRow,
  productRow,
  projectRow,
  serviceRow,
  settingsRow,
  SITE,
} from "../support/website";

/** Where every link leads: to a page that exists, or to the number and address from Website Settings. */
const PAGES = [
  "/",
  "/products",
  "/products/test-product-1",
  "/services",
  "/services/test-service-1",
  "/projects",
  "/about",
  "/contact",
  "/blog",
  "/blog/test-post-1",
  "/faqs",
  "/ahmedabad",
  "/gandhinagar",
  "/request-a-quote",
  "/privacy",
];
const MAP =
  "https://www.google.com/maps/embed?pb=!1m18!2d72.5!3d23.5!3m2!1i1024!2i768!3m3!1m2!1s0x395c2b:0x10!2sShop!5m2!1sen!2sin";
const FULL_SETTINGS = settingsRow({
  phone_secondary: "+919800000003",
  whatsapp_message: "Hello, I need water & advice.",
  instagram_url: "https://www.instagram.com/test_page/",
  facebook_url: "https://www.facebook.com/test_page",
  map_embed_url: MAP,
});
const ROWS = {
  products: [productRow(1, { service_id: serviceRow(1).id }), productRow(2)],
  product_models: [modelRow(1)],
  services: [serviceRow(1)],
  projects: [projectRow(1), projectRow(2), projectRow(3, { product_id: productRow(1).id })],
  faqs: [faqRow(1)],
  blog_posts: [postRow(1), postRow(2)],
  site_settings: [FULL_SETTINGS],
};

/** The share buttons of an article send its address to people the visitor chooses, not to the business. */
const SHARE = "[aria-labelledby=share-heading] a";
/** The official papers that the city pages take their figures from. */
const SOURCES: Record<string, string[]> = {
  "/ahmedabad": ["www.auda.org.in"],
  "/gandhinagar": ["cgwb.gov.in"],
};
const linksTo = (page: Page, start: string) => addressesOf(page.locator(`a[href^="${start}"]:not(${SHARE})`));

test.describe("with every setting filled in", () => {
  test.beforeEach(({ page }) => fillWebsite(page, ROWS));
  test.afterEach(({ page }) => emptyHands(page));

  test("every page calls, writes and sends email to the business of the settings, and to nobody else", async ({
    browser,
  }) => {
    const visitor = await newVisitor(browser);
    const words = {
      usual: "Hello, I need water & advice.",
      product: "Hi, I would like details of Test Product 1.",
      model: "Hi, I would like details of Test Model 1 (Test Product 1).",
      size: "Hi, please help me choose the size of Test Product 1.",
      service: "Hi, I would like details of Test Service 1.",
      article: "Hello, I read your article “Test Post 1” and have a question.",
    };
    for (const path of PAGES) {
      await visitor.goto(path);
      expect(await linksTo(visitor, "tel:"), path).toEqual(["tel:+919800000001", "tel:+919800000003"]);
      expect(await linksTo(visitor, "mailto:"), path).toEqual(["mailto:hello@example.com"]);
      const chats = (await linksTo(visitor, "https://wa.me/")).map((address) => new URL(address));
      expect(chats.length, path).toBeGreaterThan(0);
      for (const chat of chats) {
        expect(chat.pathname, path).toBe("/919800000002");
        expect(Object.values(words), path).toContain(chat.searchParams.get("text"));
      }
      const said = chats.map((chat) => chat.searchParams.get("text"));
      expect(said, path).toContain(words.usual);
      if (path === "/products/test-product-1") {
        expect(said).toEqual(expect.arrayContaining([words.product, words.model]));
      }
      if (path === "/services/test-service-1") expect(said).toContain(words.service);
      if (path === "/blog/test-post-1") expect(said).toContain(words.article);
    }
  });

  test("links to other websites open in a new tab, and that tab learns nothing about this one", async ({
    browser,
  }) => {
    const visitor = await newVisitor(browser);
    for (const path of PAGES) {
      await visitor.goto(path);
      const others = await visitor
        .locator('a[href^="http"]')
        .evaluateAll((links: HTMLAnchorElement[]) =>
          links.map(({ href, target, rel }) => ({ host: new URL(href).host, target, rel })),
        );
      const hosts = new Set(others.map(({ host }) => host));
      // The strip at the top, the footer and the buttons: these four are on every page.
      expect([...hosts].sort(), path).toEqual(
        [
          ...(SOURCES[path] ?? []),
          "wa.me",
          "www.facebook.com",
          "www.google.com",
          "www.instagram.com",
          ...(path === "/blog/test-post-1" ? ["www.linkedin.com"] : []),
        ].sort(),
      );
      expect(
        others.filter(({ target, rel }) => target !== "_blank" || rel !== "noopener noreferrer"),
        path,
      ).toEqual([]);
    }
  });

  test("the map opens on the Contact page only when it is asked for", async ({ browser }) => {
    const visitor = await newVisitor(browser);
    const asked: string[] = [];
    await visitor.route("https://www.google.com/**", (route) => {
      asked.push(route.request().url());
      return route.fulfill({ contentType: "text/html", body: "<title>Map</title>" });
    });
    await visitor.goto("/contact");
    await visitor.getByRole("button", { name: "Show Google map" }).scrollIntoViewIfNeeded();
    expect(asked).toEqual([]);
    await visitor.getByRole("button", { name: "Show Google map" }).press("Enter");
    const map = visitor.getByTitle("Map showing Database Water Company");
    await expect(map).toHaveAttribute("src", MAP);
    await expect(map).toBeFocused();
    expect(asked).toEqual([MAP]);
    // "Get directions" leads to the shop itself: the number Google gave the place in the map code.
    for (const link of await visitor.getByRole("link", { name: "Get directions" }).all())
      await expect(link).toHaveAttribute("href", "https://www.google.com/maps?cid=16");
  });
});

test("a setting that is empty leaves its link out", async ({ browser }) => {
  const visitor = await newVisitor(browser);
  await visitor.goto("/contact");
  await expect(visitor.getByRole("heading", { level: 1 })).toContainText("Database Water Company");
  expect(await linksTo(visitor, "tel:")).toEqual(["tel:+919800000001"]);
  await expect(visitor.getByRole("link", { name: /Instagram|Facebook/ })).toHaveCount(0);
  await expect(visitor.getByRole("region", { name: "Map" })).toHaveCount(0);
  // Without a map the way to the shop is found by its address.
  const [way] = await linksTo(visitor, "https://www.google.com/maps");
  expect(new URL(way).searchParams.get("query")).toBe("1 Test Road, Testnagar, Gujarat 382421");
});

test("the main menu, the footer and the menu of a phone lead to their pages", async ({ browser }) => {
  const names = {
    Home: "/",
    Products: "/products",
    Services: "/services",
    "Our Work": "/projects",
    Blog: "/blog",
    About: "/about",
    Contact: "/contact",
  };
  const all = { ...names, FAQs: "/faqs", Ahmedabad: "/ahmedabad", Gandhinagar: "/gandhinagar" };
  const visitor = await newVisitor(browser);
  const isAt = async (path: string) => {
    await expect(visitor).toHaveURL(`${SITE}${path}`);
    await expect(visitor.getByRole("heading", { level: 1 })).toBeVisible();
  };
  await visitor.goto("/privacy");
  for (const [name, path] of Object.entries(names)) {
    await visitor.getByRole("navigation", { name: "Main" }).getByRole("link", { name }).click();
    await isAt(path);
  }
  for (const [name, path] of Object.entries(all)) {
    await visitor.getByRole("navigation", { name: "Footer" }).getByRole("link", { name }).click();
    await isAt(path);
  }
  await visitor.getByRole("link", { name: "Privacy policy" }).last().click();
  await isAt("/privacy");
  await visitor.getByRole("banner").getByRole("link", { name: "Database Water Company, home" }).click();
  await isAt("/");

  await visitor.setViewportSize({ width: 375, height: 700 });
  for (const [name, path] of Object.entries(names)) {
    await visitor.getByRole("button", { name: "Open menu" }).click();
    await visitor.getByRole("navigation", { name: "Main" }).getByRole("link", { name }).click();
    await isAt(path);
    await expect(visitor.getByRole("button", { name: "Open menu" })).toBeVisible();
  }
});

test("following every link reaches every page, and links to a part of a page find that part", async ({
  request,
}) => {
  const pages = new Map<string, string>();
  const parts = new Set<string>();
  const waiting = ["/"];
  for (let path = waiting.pop(); path !== undefined; path = waiting.pop()) {
    if (pages.has(path)) continue;
    const answer = await request.get(path);
    expect(answer.status(), path).toBe(200);
    const text = await answer.text();
    pages.set(path, text);
    for (const [, address] of text.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
      if (!/^[/#]/.test(address)) continue;
      const { pathname, search, hash } = new URL(address.replaceAll("&amp;", "&"), `http://site${path}`);
      waiting.push(pathname + search);
      if (hash) parts.add(pathname + search + hash);
    }
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, address]) => new URL(address).pathname,
  );
  expect(listed.length).toBeGreaterThan(15);
  expect(listed.filter((path) => !pages.has(path))).toEqual([]);
  expect(parts.size).toBeGreaterThan(10);
  const isMissing = (part: string) => {
    const [path, name] = part.split("#");
    return !pages.get(path)!.includes(` id="${decodeURIComponent(name)}"`);
  };
  expect([...parts].filter(isMissing)).toEqual([]);
});
