import { expect, test } from "@playwright/test";
import {
  clientRow,
  emptyHands,
  faqRow,
  fillWebsite,
  modelRow,
  newVisitor,
  productRow,
  postRow,
  projectRow,
  readAgain,
  serviceRow,
  setStub,
  SITE,
} from "../support/website";

/** The website with nothing to show, with something hidden, and with a database that does not answer. */
const FIXED_PAGES = [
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

test.afterEach(async ({ page }, info) => {
  // After an outage the website waits 15 seconds before it asks the database again.
  info.setTimeout(info.timeout + 20_000);
  await emptyHands(page);
});

test("a website without products, services, projects, clients and questions has no broken page", async ({
  page,
  browser,
}) => {
  await fillWebsite(page, {
    products: [],
    product_models: [],
    services: [],
    projects: [],
    faqs: [],
    blog_posts: [],
    clients: [clientRow(1, { is_published: false })],
  });
  const visitor = await newVisitor(browser);
  const mistakes: string[] = [];
  visitor.on("pageerror", (error) => mistakes.push(`${visitor.url()}: ${error.message}`));
  visitor.on("console", (message) => {
    if (message.type() === "error") mistakes.push(`${visitor.url()}: ${message.text()}`);
  });
  for (const path of FIXED_PAGES) {
    const answer = await visitor.goto(path);
    expect(answer!.status(), path).toBe(200);
    await expect(visitor.getByRole("heading", { level: 1 }), path).toHaveCount(1);
    // No list, table or section stands there with nothing in it.
    const empty = visitor.locator("main").locator("ul:empty, ol:empty, dl:empty, tbody:empty, section:empty");
    await expect(empty, path).toHaveCount(0);
    for (const text of await visitor.locator('script[type="application/ld+json"]').allTextContents())
      expect(() => JSON.parse(text), path).not.toThrow();
  }
  expect(mistakes).toEqual([]);

  await visitor.goto("/");
  await expect(visitor.getByText("No products are listed at the moment", { exact: false })).toBeVisible();
  await expect(visitor.getByText("No services are listed at the moment", { exact: false })).toBeVisible();
  await expect(visitor.getByRole("link", { name: /^View all/ })).toHaveCount(0);
  // Projects, clients and questions are left out together with their headings.
  await expect(visitor.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
    "Our products",
    "Our services",
    "Industries we serve",
    "Why choose us",
    "How an installation works",
    "Get a quote for your water system",
  ]);
  // An industry has no system to name, so its button opens an empty form.
  await visitor.getByText("Hotels and restaurants", { exact: true }).click();
  const industries = visitor.getByRole("region", { name: "Industries we serve" });
  await expect(industries.getByText("Systems and services")).toHaveCount(0);
  await industries.locator("details[open]").getByRole("link", { name: "Enquire now" }).click();
  const need = visitor.getByRole("dialog", { name: "Request a quote" }).getByLabel("What do you need?");
  await expect(need).toHaveValue("");
  await expect(need.locator("option")).toHaveText(["Choose one", "Something else, or not sure"]);

  const sitemap = await (await visitor.request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, address]) => new URL(address).pathname,
  );
  expect(listed.sort()).toEqual([...FIXED_PAGES].sort());
});

test("what is hidden in the panel is nowhere on the website, also not where something else names it", async ({
  page,
  browser,
}) => {
  const hidden = { is_published: false };
  await fillWebsite(page, {
    products: [
      productRow(1, { service_id: serviceRow(2).id }),
      productRow(2, { name: "Secret Product", ...hidden }),
    ],
    product_models: [
      modelRow(1),
      modelRow(2, { name: "Secret Model", ...hidden }),
      modelRow(3, { name: "Secret Second Model", product_id: productRow(2).id }),
    ],
    services: [serviceRow(1), serviceRow(2, { name: "Secret Service", ...hidden })],
    projects: [
      projectRow(1, { product_id: productRow(2).id }),
      projectRow(2, { title: "Secret Project", ...hidden }),
    ],
    clients: [clientRow(1), clientRow(2, { name: "Secret Client", ...hidden })],
    faqs: [faqRow(1), faqRow(2, { question: "Secret question?", ...hidden })],
    blog_posts: [
      postRow(1, { body: "Read [the next one](/blog/test-post-2)." }),
      postRow(2, { name: "Secret Post", ...hidden }),
      postRow(3, { name: "Secret Later Post", publish_at: "2099-01-01T03:30:00.000Z" }),
    ],
  });
  const visitor = await newVisitor(browser);
  for (const path of [
    "/products/test-product-2",
    "/services/test-service-2",
    "/blog/test-post-2",
    "/blog/test-post-3",
  ]) {
    const answer = await visitor.goto(path);
    expect(answer!.status(), path).toBe(404);
    await expect(visitor.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(visitor.getByRole("main").getByRole("link", { name: "See products" })).toBeVisible();
  }
  for (const path of [
    ...FIXED_PAGES,
    "/products/test-product-1",
    "/services/test-service-1",
    "/blog/test-post-1",
    "/sitemap.xml",
  ]) {
    const text = await (await visitor.request.get(path)).text();
    expect(text, path).not.toContain("Secret");
    expect(text, path).not.toContain("test-product-2");
    expect(text, path).not.toContain("test-service-2");
    expect(text, path).not.toMatch(/test-post-[23]/);
  }
  // An old link in a message still opens the form, with nothing chosen.
  await visitor.goto("/request-a-quote?item=test-product-2");
  await expect(visitor.getByLabel("What do you need?")).toHaveValue("");
});

test("while the database is away visitors see the saved copy, and afterwards the database again", async ({
  page,
  browser,
}) => {
  await readAgain(page);
  await setStub(page.request, { brokenTable: "every" });
  const visitor = await newVisitor(browser);
  for (const path of FIXED_PAGES) {
    expect((await visitor.goto(path))!.status(), path).toBe(200);
    await expect(visitor.getByRole("heading", { level: 1 }), path).toBeVisible();
  }
  await visitor.goto("/products/commercial-ro");
  await expect(visitor.getByRole("heading", { level: 1 })).toHaveText("Commercial RO Systems");
  await visitor.goto("/request-a-quote?item=commercial-ro");
  await expect(visitor.getByLabel("What do you need?")).toHaveValue("Commercial RO Systems");
  // This one is not in the saved copy. It is not gone, so the page does not say so.
  await visitor.goto("/products/database-only-product");
  await expect(visitor.getByRole("heading", { level: 1 })).toHaveText("This page is temporarily unavailable");
  await expect(visitor.getByRole("main").getByRole("link", { name: "Contact us" })).toBeVisible();

  await setStub(page.request, { brokenTable: "" });
  await expect(async () => {
    await visitor.getByRole("button", { name: "Try again" }).click();
    await expect(visitor.getByRole("heading", { level: 1 })).toHaveText("Database Only Product", {
      timeout: 1000,
    });
  }).toPass({ timeout: 25_000 });
  await visitor.goto(`${SITE}/products`);
  await expect(visitor.getByText("Commercial RO Systems")).toHaveCount(0);
});

test("a question keeps its answer when the product it links to is hidden, and loses only the link", async ({
  page,
  browser,
}) => {
  const link = { link_label: "See the product", link_href: "/products/test-product-1" };
  const fixed = { link_label: "Ask us", link_href: "/contact" };
  const faqs = [faqRow(1, link), faqRow(2, fixed)];
  const visitor = await newVisitor(browser);
  const open = async () => {
    await visitor.goto("/faqs");
    await visitor.getByText("Test question 1?").click();
    await expect(visitor.getByText("The answer to question 1.")).toBeVisible();
  };
  const main = visitor.getByRole("main");
  await fillWebsite(page, { products: [productRow(1)], faqs });
  await open();
  await expect(main.locator('a[href="/products/test-product-1"]')).toBeVisible();

  await fillWebsite(page, { products: [productRow(1, { is_published: false })], faqs });
  await open();
  await expect(main.locator('a[href="/products/test-product-1"]')).toHaveCount(0);
  await expect(main.getByText("See the product")).toHaveCount(0);
  // A link to a page that is always there stays.
  await visitor.getByText("Test question 2?").click();
  await expect(main.getByRole("link", { name: "Ask us" })).toBeVisible();
});
