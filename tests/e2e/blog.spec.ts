import { expect, test, type APIRequestContext } from "@playwright/test";
import {
  blogCategoryRow,
  emptyHands,
  fillWebsite,
  many,
  newVisitor,
  postRow,
  productRow,
  setStub,
  signIn,
  SITE,
} from "../support/website";

/** The blog: what visitors and Google get, and the way of a post from draft to live in the panel. */
const POST = "/blog/database-only-post";
const read = async (request: APIRequestContext, path: string) => {
  const answer = await request.get(SITE + path);
  return { status: answer.status(), text: await answer.text() };
};

test("only a live post is on the website: its page, the list and the sitemap", async ({ request }) => {
  const list = await read(request, "/blog");
  expect(list.status).toBe(200);
  expect(list.text).toContain("Database Only Post");
  const post = await read(request, POST);
  expect(post.status).toBe(200);
  expect(post.text).toContain("2 November 2026");
  const sitemap = await read(request, "/sitemap.xml");
  expect(sitemap.text).toContain(`${POST}<`);
  for (const path of ["/blog/waiting-post", "/blog/draft-post", "/blog/none"])
    expect((await read(request, path)).status, path).toBe(404);
  for (const { text } of [list, post, sitemap])
    expect(text).not.toMatch(/waiting-post|Waiting Post|draft-post|Draft Post/);
});

test("an old address of a live post leads to the new one, and nowhere for a post that waits", async ({
  request,
}) => {
  const moved = await request.get(`${SITE}/blog/old-post`, { maxRedirects: 0 });
  expect(moved.status()).toBe(308);
  expect(moved.headers().location).toMatch(/\/blog\/database-only-post$/);
  expect((await read(request, "/blog/old-waiting-post")).status).toBe(404);
});

test("a search is not for Google, and a page of the list that is not there is not found", async ({
  request,
}) => {
  const found = await read(request, "/blog?q=database");
  expect(found.text).toContain("Database Only Post");
  expect(found.text).toContain('content="noindex, follow');
  const none = await read(request, "/blog?q=something-else");
  expect(none.status).toBe(200);
  expect(none.text).toContain("No articles found");
  expect((await read(request, "/blog?category=test-guides")).text).toContain("Database Only Post");
  for (const page of ["2", "0", "x"]) expect((await read(request, `/blog?page=${page}`)).status).toBe(404);
});

test("Google gets a title, a description, a picture and the dates of a post", async ({ request }) => {
  const { text } = await read(request, POST);
  expect(text).toContain("<title>Database Only Post | Database Water Company</title>");
  expect(text).toMatch(/<link rel="canonical" href="https:\/\/[^"]+\/blog\/database-only-post"\/>/);
  expect(text).toContain('<meta property="og:type" content="article"/>');
  const found = [...text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json))
    .find((part) => part["@type"] === "BlogPosting");
  expect(found).toMatchObject({
    headline: "Database Only Post",
    datePublished: "2026-11-02T03:30:00.000Z",
    author: { name: "Database Water Company" },
  });
  expect(found.image).toMatch(/^https:\/\/.+pool-filter-valves\.webp$/);
});

test.describe("with posts of its own", () => {
  test.afterEach(async ({ page }, info) => {
    info.setTimeout(info.timeout + 20_000);
    await emptyHands(page);
  });

  test("a post is drawn from its marks, and a link to a page that is not there stays words", async ({
    page,
    browser,
  }) => {
    const body = [
      "One **bold** word.",
      "## A part",
      "- First\n- Second",
      "1. Step one\n2. Step two",
      "| Limit | Value |\n| --- | --- |\n| Upper | 2000 |",
      "!! Mind this.",
      "> Said so.",
      '![A tap](/images/projects/pool-filter-valves.webp 885x590 "Our caption")',
      "[Products](/products) and [a post to come](/blog/test-post-2), <b>not code</b>.",
    ].join("\n\n");
    await fillWebsite(page, {
      blog_posts: [postRow(1, { body }), postRow(2, { publish_at: "2099-01-01T03:30:00.000Z" })],
    });
    const visitor = await newVisitor(browser);
    await visitor.goto("/blog/test-post-1");
    const article = visitor.getByRole("article").first();
    await expect(article.getByRole("heading", { level: 2, name: "A part" })).toBeVisible();
    await expect(article.getByRole("columnheader")).toHaveText(["Limit", "Value"]);
    await expect(article.getByRole("cell")).toHaveText(["2000"]);
    await expect(article.locator("blockquote")).toHaveText("Said so.");
    await expect(article.getByRole("figure")).toContainText("Our caption");
    await expect(article.locator("ul > li")).toHaveText(["First", "Second"]);
    await expect(article.locator("ol > li")).toHaveText(["Step one", "Step two"]);
    await expect(article.locator("strong")).toHaveText("bold");
    await expect(article.locator("p").filter({ hasText: "a post to come" }).getByRole("link")).toHaveText([
      "Products",
    ]);
    await expect(article.getByText("a post to come")).toBeVisible();
    await expect(article.getByText("<b>not code</b>", { exact: false })).toBeVisible();
  });

  test("a product page links the live posts about it beside its questions, and nothing else", async ({
    page,
    browser,
  }) => {
    const product = productRow(1, { faqs: [{ question: "Does it fit?", answer: "Yes, it does." }] });
    await fillWebsite(page, {
      products: [product, productRow(2, { faqs: [{ question: "Other?", answer: "No." }] })],
      blog_posts: [
        postRow(1, { related_product_ids: [product.id] }),
        postRow(2, { related_product_ids: [product.id], publish_at: "2099-01-01T03:30:00.000Z" }),
        postRow(3),
      ],
    });
    const visitor = await newVisitor(browser);
    await visitor.goto("/products/test-product-1");
    const guides = visitor.getByRole("navigation", { name: "Read more in our guides" });
    await expect(guides.getByRole("link")).toHaveText(["Test Post 1"]);
    await expect(guides.getByRole("link")).toHaveAttribute("href", "/blog/test-post-1");
    await visitor.goto("/products/test-product-2");
    await expect(visitor.getByRole("heading", { name: "Questions about this product" })).toBeVisible();
    await expect(visitor.getByRole("navigation", { name: "Read more in our guides" })).toHaveCount(0);
  });

  test("a warning, the steps of a flow and the sources at the end are drawn from the text, also on a phone", async ({
    page,
    browser,
  }) => {
    const body = [
      "The answer, with the [Indian standard](https://www.bis.gov.in/is-10500) and [our softeners](/products).",
      "!! Mind this.",
      "!! **Warning:** do not drink it.",
      "!! Flow: Water comes in | Water softener | Taps, shower and geyser | RO purifier in the kitchen | Drinking water",
      "Again the [same standard](https://www.bis.gov.in/is-10500), and the [survey](https://www.usgs.gov/hardness).",
    ].join("\n\n");
    await fillWebsite(page, { blog_posts: [postRow(1, { body })] });
    for (const width of [1280, 390, 320]) {
      const visitor = await newVisitor(browser, { width, height: 900 });
      await visitor.goto("/blog/test-post-1");
      const article = visitor.getByRole("article").first();
      await expect(article.getByText("Warning: do not drink it.")).toBeVisible();
      const steps = article.locator("ol > li");
      await expect(steps).toHaveText([
        "Water comes in",
        "Water softener",
        "Taps, shower and geyser",
        "RO purifier in the kitchen",
        "Drinking water",
      ]);
      const boxes = await steps.evaluateAll((items) =>
        items.map((item) => item.getBoundingClientRect().toJSON()),
      );
      // Beside each other where the column is wide, under each other on a phone; never wider than the screen.
      const isRow = boxes.every(({ y }) => Math.abs(y - boxes[0].y) < 1);
      expect(isRow, `${width}px`).toBe(width >= 1024);
      expect(Math.max(...boxes.map(({ right }) => right))).toBeLessThanOrEqual(width);
      expect(await visitor.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const sources = article.getByRole("region", { name: "Sources" });
      await expect(sources.getByRole("link")).toHaveText(["Indian standard", "survey"]);
      await expect(sources).toContainText("bis.gov.in");
      await visitor.context().close();
    }
  });

  test("a draft becomes a scheduled post, goes live and comes off again", async ({ page, browser }) => {
    test.setTimeout(120_000);
    await setStub(page.request, { rows: "first", keepsChanges: true });
    await signIn(page);
    const visitor = await newVisitor(browser);
    const status = async () => (await visitor.request.get(`${SITE}/blog/a-new-post`)).status();

    await page.goto(`${SITE}/sgtadmin/blog/new`);
    await page.getByRole("textbox", { name: "Title" }).fill("A new post");
    await page.getByRole("button", { name: "Add post" }).click();
    await expect(page.getByText("A new post was added as a draft.", { exact: false })).toBeVisible();
    expect(await status()).toBe(404);

    // Without a summary, a text and a photo it stays a draft, and the form says what is missing.
    await page.getByRole("link", { name: "Edit A new post" }).click();
    await page.getByRole("radio", { name: /^Live/ }).check();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Enter a summary, or save it as a draft.").first()).toBeVisible();
    await page.getByRole("textbox", { name: "Summary" }).fill("What the post is about.");
    await page.getByRole("textbox", { name: "Text of the article" }).fill("The first paragraph.");
    // The part with the mistake opened by itself.
    await page
      .locator('input[type="file"]')
      .first()
      .setInputFiles("public/images/projects/pool-filter-valves.webp");
    await page.getByLabel("What does this photo show?").fill("A pool filter");
    await page.getByRole("radio", { name: /^Scheduled/ }).check();
    await page.getByLabel("Date", { exact: true }).fill("2099-01-01");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText(/^Saved\. It goes live/)).toBeVisible();
    expect(await status()).toBe(404);

    await page.getByRole("radio", { name: /^Live/ }).check();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved. Visitors can read it now.")).toBeVisible();
    await visitor.goto("/blog");
    await visitor.getByRole("main").getByRole("link", { name: "A new post" }).click();
    await expect(visitor.getByRole("heading", { level: 1, name: "A new post" })).toBeVisible();

    await page.goto(`${SITE}/sgtadmin/blog`);
    await page.getByRole("switch", { name: "Show A new post on the website" }).click();
    await expect(page.getByText("A new post is a draft now. Visitors cannot see it.")).toBeVisible();
    expect(await status()).toBe(404);
  });

  test("categories, the order of questions, the large post and a new address are kept", async ({
    page,
    browser,
  }) => {
    test.setTimeout(120_000);
    await setStub(page.request, { rows: "first", keepsChanges: true });
    await setStub(page.request, {
      rows: {
        products: [productRow(1)],
        blog_categories: [blogCategoryRow(1)],
        blog_posts: many(5, (number) => postRow(number, { is_featured: number === 1 })),
      },
    });
    await signIn(page);

    await page.goto(`${SITE}/sgtadmin/blog/categories`);
    await page.getByRole("button", { name: "Add category" }).click();
    await page.getByLabel("Name of the category").fill("Water Testing");
    await page.locator("form").getByRole("button", { name: "Add category" }).click();
    await expect(page.getByText("Water Testing was added.")).toBeVisible();

    await page.goto(`${SITE}/sgtadmin/blog/${postRow(3).id}`);
    await expect(page.getByLabel("Title", { exact: true })).toBeEditable();
    await page.getByLabel("Category", { exact: true }).selectOption({ label: "Water Testing" });
    await page.getByRole("heading", { name: "Key Takeaways" }).click();
    await page.getByLabel("Points").fill("One point\nTwo points");
    await page.getByRole("heading", { name: "Related Products" }).click();
    await page.getByRole("checkbox", { name: "Test Product 1" }).check();
    await page.getByRole("heading", { name: "Article FAQs" }).click();
    for (const number of [1, 2]) {
      await page.getByRole("button", { name: "Add a question" }).click();
      await page.getByLabel(`Question ${number}`, { exact: true }).fill(`Which one is number ${number}?`);
      await page.getByLabel(`Answer ${number}`, { exact: true }).fill(`Answer ${number}.`);
    }
    await page.getByRole("button", { name: "Move question 2 up" }).click();
    await page.getByRole("heading", { name: "SEO Settings", level: 2 }).click();
    await page.getByLabel("Page address").fill("another-address");
    await page.getByRole("checkbox", { name: /^Show large/ }).check();
    // Two points are too few.
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText(/^Write 3 to 5 points/)).toBeVisible();
    await page.getByLabel("Points").fill("One point\nTwo points\nThree points");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved. Visitors can read it now.")).toBeVisible();

    const visitor = await newVisitor(browser);
    await visitor.goto("/blog");
    await expect(visitor.getByRole("main").getByRole("article").first()).toContainText("Test Post 3");
    await visitor.goto("/blog/test-post-3");
    await expect(visitor).toHaveURL(/\/blog\/another-address$/);
    const main = visitor.getByRole("main");
    await expect(main.getByRole("region", { name: "Key takeaways" }).getByRole("listitem")).toHaveCount(3);
    await expect(
      main.getByRole("region", { name: "Questions about this topic" }).locator("summary"),
    ).toHaveText(["Which one is number 2?", "Which one is number 1?"]);
    await expect(
      main.getByRole("region", { name: "Related products and services" }).getByRole("link"),
    ).toHaveCount(1);
    await visitor.context().close();
  });
});

test("a scheduled post goes live by itself within about a minute of its time", async ({ request }) => {
  test.setTimeout(150_000);
  const due = new Date(Date.now() + 15_000).toISOString();
  const { tables } = await (await request.get("http://127.0.0.1:3999/control?rows=all")).json();
  try {
    await setStub(request, {
      rows: { blog_posts: [...tables.blog_posts, postRow(7, { slug: "due-soon", publish_at: due })] },
    });
    expect((await read(request, "/blog/due-soon")).status).toBe(404);
    await expect
      .poll(async () => (await read(request, "/blog/due-soon")).status, {
        timeout: 100_000,
        intervals: [2000],
      })
      .toBe(200);
    expect(Date.now()).toBeGreaterThan(new Date(due).getTime());
    expect((await read(request, "/blog")).text).toContain("Test Post 7");
  } finally {
    await setStub(request, { rows: "first" });
    // The website keeps its copy for a minute.
    await expect
      .poll(async () => (await read(request, "/blog/due-soon")).status, {
        timeout: 80_000,
        intervals: [2000],
      })
      .toBe(404);
  }
});

test.describe("how the blog is laid out", () => {
  test.afterEach(async ({ page }, info) => {
    info.setTimeout(info.timeout + 20_000);
    await emptyHands(page);
  });

  const part = "Some words about water and what it carries. ".repeat(12);
  const body = [part, "## One", part, "## Two", part, "## Three", part].join("\n\n");

  test("cards of a row are one size, and the list never scrolls sideways", async ({ page, browser }) => {
    test.setTimeout(90_000);
    const categories = many(3, blogCategoryRow);
    const posts = many(12, (number) =>
      postRow(number, {
        category_id: categories[number % 3].id,
        short_description: "Words about water. ".repeat(1 + (number % 5) * 3),
      }),
    );
    await fillWebsite(page, { blog_posts: posts, blog_categories: categories });
    const visitor = await newVisitor(browser);
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await visitor.setViewportSize({ width, height: 800 });
      await visitor.goto("/blog");
      expect(await visitor.evaluate(() => document.documentElement.scrollWidth), `at ${width}`).toBe(width);
      // The words of the large card keep clear of its photo.
      if (width >= 768) {
        const large = visitor.locator("main article").first();
        const photo = (await large.locator("img").boundingBox())!;
        const name = (await large.getByRole("heading").boundingBox())!;
        expect(name.x - photo.x - photo.width, `beside the photo at ${width}`).toBeGreaterThanOrEqual(20);
      }
      const cards = await visitor.locator("main li > article").evaluateAll((all) =>
        all.map((card) => {
          const { top, width: wide, height } = card.getBoundingClientRect();
          return { top: Math.round(top), size: `${Math.round(wide)}x${Math.round(height)}` };
        }),
      );
      expect(cards).toHaveLength(9);
      for (const [, row] of Map.groupBy(cards, ({ top }) => top))
        expect(new Set(row.map(({ size }) => size)).size, `a row at ${width}`).toBe(1);
      const perRow = cards.filter(({ top }) => top === cards[0].top).length;
      expect(perRow, `cards in a row at ${width}`).toBe(width >= 1024 ? 3 : width >= 768 ? 2 : 1);
    }

    // Search, a category and the way back.
    await visitor.getByRole("searchbox", { name: "Search articles" }).fill("Test Post 12");
    await visitor.getByRole("button", { name: "Search" }).click();
    await expect(visitor).toHaveURL(/\?q=Test\+Post\+12$/);
    await expect(visitor.getByRole("main").getByRole("article")).toHaveCount(1);
    await visitor.getByRole("link", { name: "Clear search" }).click();
    await visitor.getByRole("link", { name: "Test Category 1", exact: true }).click();
    await expect(visitor.getByRole("main").getByRole("article")).toHaveCount(4);
    await expect(visitor.getByRole("searchbox")).toHaveValue("");
    await visitor.goBack();
    await expect(visitor.getByRole("main").getByRole("article")).toHaveCount(10);
    await visitor
      .getByRole("navigation", { name: "Pages of the blog" })
      .getByRole("link", { name: "Next" })
      .click();
    await expect(visitor.getByRole("main").getByRole("article")).toHaveCount(2);
    await visitor.context().close();
  });

  test("the contents and the ways to ask stay beside the article and never leave it", async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000);
    const wide =
      "| Reading | Meaning | Next step |\n| --- | --- | --- |\n| Below 500 | Within the limit | Third value |";
    const long = [wide, body, body].join("\n\n## Between\n\n");
    await fillWebsite(page, { blog_posts: [postRow(1, { body: long }), postRow(2)] });
    const visitor = await newVisitor(browser);
    await visitor.emulateMedia({ reducedMotion: "reduce" });
    await visitor.setViewportSize({ width: 1366, height: 768 });
    await visitor.goto("/blog/test-post-1");
    const article = visitor.getByRole("article").first();
    const contents = visitor.getByRole("main").getByRole("complementary").getByRole("navigation");
    const contact = visitor
      .getByRole("main")
      .getByRole("complementary")
      .getByRole("heading", { name: "Ask about your water" });
    await expect(visitor.getByRole("main").locator("dl")).toHaveCount(0);
    const photo = (await article.locator("img").first().boundingBox())!;
    expect(photo.width / photo.height).toBeCloseTo(16 / 9, 1);
    expect(photo.x + photo.width).toBeLessThan((await contents.boundingBox())!.x);
    // The photo and the contents start together, below the navy header and never on it.
    const ground = (await visitor.locator("main .on-navy").first().boundingBox())!;
    expect(photo.y).toBeGreaterThanOrEqual(ground.y + ground.height + 16);
    expect((await contents.boundingBox())!.y).toBeCloseTo(photo.y, 0);

    // A press leads to the part, clear of the header, and marks it.
    await contents.getByRole("link", { name: "Two" }).first().click();
    await expect(visitor).toHaveURL(/#two$/);
    const heading = article.locator("#two");
    await expect(heading).toBeFocused();
    expect((await heading.boundingBox())!.y).toBeGreaterThan(80);
    await expect(contents.locator('[aria-current="location"]')).toHaveText("Two");
    await expect(contact).toBeInViewport();

    // At the end of the article the part at the side ends too.
    await visitor.getByRole("contentinfo").scrollIntoViewIfNeeded();
    const end = (await article.boundingBox())!;
    const side = (await visitor.getByRole("main").getByRole("complementary").locator("> div").boundingBox())!;
    expect(side.y + side.height).toBeLessThanOrEqual(end.y + end.height + 1);

    // On a phone the contents are folded above the text, and nothing stands at the side.
    await visitor.setViewportSize({ width: 390, height: 844 });
    await visitor.goto("/blog/test-post-1");
    await expect(contents).toBeHidden();
    await article.getByText("In this article").click();
    await article.getByRole("link", { name: "Three" }).first().click();
    await expect(article.locator("#three")).toBeInViewport();
    // A table of three columns stands as blocks on a phone, so all of it is on the screen.
    const table = article.getByRole("table");
    await expect(table.getByRole("cell").last()).toContainText("Third value");
    expect(
      await table.evaluate(({ scrollWidth, parentElement }) => scrollWidth <= parentElement!.clientWidth),
    ).toBe(true);
    for (const width of [320, 390, 768, 1024, 1920]) {
      await visitor.setViewportSize({ width, height: 800 });
      expect(await visitor.evaluate(() => document.documentElement.scrollWidth), `at ${width}`).toBe(width);
    }
    await visitor.context().close();
  });
});
