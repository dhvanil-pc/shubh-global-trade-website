import { expect, test, type APIRequestContext } from "@playwright/test";
import { emptyHands, fillWebsite, newVisitor, postRow, setStub, signIn, SITE } from "../support/website";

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
      "[Products](/products) and [a post to come](/blog/test-post-2), <b>not code</b>.",
    ].join("\n\n");
    await fillWebsite(page, {
      blog_posts: [postRow(1, { body }), postRow(2, { publish_at: "2099-01-01T03:30:00.000Z" })],
    });
    const visitor = await newVisitor(browser);
    await visitor.goto("/blog/test-post-1");
    const article = visitor.getByRole("article").first();
    await expect(article.getByRole("heading", { level: 2, name: "A part" })).toBeVisible();
    await expect(article.locator("ul > li")).toHaveText(["First", "Second"]);
    await expect(article.locator("ol > li")).toHaveText(["Step one", "Step two"]);
    await expect(article.locator("strong")).toHaveText("bold");
    await expect(article.getByRole("link")).toHaveText(["Products"]);
    await expect(article.getByText("a post to come")).toBeVisible();
    await expect(article.getByText("<b>not code</b>", { exact: false })).toBeVisible();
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
    await page.getByRole("textbox", { name: "Text of the post" }).fill("The first paragraph.");
    await page.locator('input[type="file"]').setInputFiles("public/images/projects/pool-filter-valves.webp");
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
    await visitor.getByRole("link", { name: "A new post" }).click();
    await expect(visitor.getByRole("heading", { level: 1, name: "A new post" })).toBeVisible();

    await page.goto(`${SITE}/sgtadmin/blog`);
    await page.getByRole("switch", { name: "Show A new post on the website" }).click();
    await expect(page.getByText("A new post is a draft now. Visitors cannot see it.")).toBeVisible();
    expect(await status()).toBe(404);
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

  test("cards are one size, and a post asks for a call only once the reader is in it", async ({
    page,
    browser,
  }) => {
    await fillWebsite(page, { blog_posts: [postRow(1, { body }), postRow(2)] });
    const visitor = await newVisitor(browser);

    await visitor.setViewportSize({ width: 1366, height: 768 });
    await visitor.goto("/blog");
    const widths = await visitor
      .locator("main li > article")
      .evaluateAll((cards) => cards.map((card) => Math.round(card.getBoundingClientRect().width)));
    expect(widths).toHaveLength(2);
    expect(widths[0]).toBe(widths[1]);
    expect(widths[0]).toBeLessThan(1366 / 3);

    // On a computer: the text at once with the photo beside it, and no ask panel until the reader scrolls.
    await visitor.goto("/blog/test-post-1");
    const article = visitor.getByRole("article").first();
    const ask = visitor.getByRole("heading", { name: "Still have a question?" });
    const text = (await article.locator("p").first().boundingBox())!;
    const photo = (await article.locator("img").boundingBox())!;
    expect(text.y).toBeLessThan(500);
    expect(text.x + text.width).toBeLessThan(photo.x);
    await expect(ask).toBeHidden();
    await visitor.evaluate(() => scrollTo({ top: 700, behavior: "instant" }));
    await expect(ask).toBeInViewport();
    expect((await ask.boundingBox())!.x).toBeGreaterThan(text.x + text.width);

    // On a phone: a short one in the middle of the text, before the part nearest to it.
    await visitor.setViewportSize({ width: 390, height: 844 });
    await expect(ask).toHaveCount(1);
    await expect(article.locator("aside + h2")).toHaveText("Two");
    await expect(article.locator("aside dl")).toHaveCount(0);
    await visitor.context().close();
  });
});
