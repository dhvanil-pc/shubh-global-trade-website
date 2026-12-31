import { expect, test, type Page } from "@playwright/test";
import {
  blogCategoryRow,
  fillWebsite,
  newVisitor,
  postRow,
  productRow,
  serviceRow,
  signIn,
  SITE,
} from "../support/website";

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const picture = (name: string) => ({
  src: `/images/${name}.webp`,
  alt: "Test picture",
  width: 1536,
  height: 1024,
});
const PICTURES = [
  "pages/water-sample-vial-softener-vessels",
  "products/water-softener-plant-blue-vessels",
  "products/under-counter-home-ro-purifier-kitchen",
  "products/commercial-ro-plant-steel-frame",
  "services/ro-water-purifier-filter-replacement",
].map(picture);
const paragraph =
  "This is a sample paragraph for a picture of the page. It has a few sentences of normal length, so the lines, the space between them and the width of the column can be judged as a reader sees them.";
const body = [
  paragraph,
  "!! **Read this first.** One number does not say everything. A sample box with two sentences.",
  "## The first part of the sample",
  paragraph,
  "| Sample reading | What it means | What to do next |\n| --- | --- | --- |\n| Below 500 | Within the sample limit | A longer cell with a sentence in it, to see how it wraps on a phone. |\n| 500 to 2,000 | Above the sample limit | Another sentence of a normal length. |",
  "## A second part with a longer name that takes two lines",
  paragraph,
  "- The first point\n- The second point, a little longer than the first\n- The third point",
  "> A quote of one sentence, to see how it looks.",
  "## How to do it",
  "1. Take the first step.\n2. Then take the second step.\n3. Write down the result.",
  '![A tap](/images/projects/pool-filter-valves.webp 885x590 "A caption under the photo")',
  "### A smaller heading",
  paragraph,
  "## What to do next",
  paragraph,
  paragraph,
].join("\n\n");
const names = [
  "What is a sample article, and how long is its name?",
  "Sample guide to choosing a plant",
  "When to change the sample filter and membrane",
  "Short sample",
];
const post = (n: number) =>
  postRow(n, {
    name: `${names[n % 4]} (${n})`,
    short_description:
      "A sample summary of two sentences, as long as the summaries of real articles. It says what the reader will learn.",
    image: PICTURES[n % 5],
    body,
    category_id: blogCategoryRow((n % 4) + 1).id,
    takeaways: [
      "The first sample point of the article.",
      "The second point, in one full sentence.",
      "The third point.",
    ],
    faqs: [
      { question: "Is this a sample question?", answer: "Yes.\n\nIt shows the design." },
      { question: "Is this the second one?", answer: "Yes." },
    ],
    related_product_ids: [productRow(1).id, productRow(2).id],
    related_service_ids: [serviceRow(1).id],
  });
const rows = (count: number) => ({
  blog_posts: Array.from({ length: count }, (_, i) => post(i + 1)),
  blog_categories: [1, 2, 3, 4].map((n) =>
    blogCategoryRow(n, {
      name: ["RO Plants", "Water Softeners", "Water Purifiers", "Maintenance & AMC"][n - 1],
    }),
  ),
  products: [
    productRow(1, { name: "Sample RO Systems", images: [PICTURES[2]] }),
    productRow(2, { name: "Sample Softeners", images: [PICTURES[1]] }),
  ],
  services: [serviceRow(1, { name: "Sample Purifier Sales & Service", images: [PICTURES[4]] })],
});

async function shoot(page: Page, name: string, full = true) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((done) => setTimeout(done, 25));
    }
    scrollTo({ top: 0, behavior: "instant" });
    await Promise.race([
      Promise.all([...document.images].map((image) => image.decode().catch(() => {}))),
      new Promise((done) => setTimeout(done, 4000)),
    ]);
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `pictures/${name}.jpg`, type: "jpeg", quality: 72, fullPage: full });
}
/** Says which part is wider than the screen, if the page scrolls sideways. */
async function noSideways(page: Page, name: string) {
  const wide = await page.evaluate(() => {
    if (document.documentElement.scrollWidth <= innerWidth) return [];
    const isClipped = (element: Element) => {
      for (let up = element.parentElement; up && up !== document.body; up = up.parentElement)
        if (getComputedStyle(up).overflowX !== "visible") return true;
      return false;
    };
    return [...document.querySelectorAll("body *")]
      .filter((element) => element.getBoundingClientRect().right > innerWidth + 0.5 && !isClipped(element))
      .map((element) => `${element.outerHTML.slice(0, 160)} -> ${element.getBoundingClientRect().right}`)
      .concat(`page ${document.documentElement.scrollWidth}`);
  });
  if (wide.length > 0) console.log("WIDE", name, JSON.stringify(wide.slice(0, 12)));
  expect.soft(wide, name).toEqual([]);
}

test("hero: every width", async ({ page, browser }) => {
  await fillWebsite(page, rows(1));
  for (const width of WIDTHS) {
    const visitor = await newVisitor(browser, { width, height: width < 768 ? 760 : 900 });
    await visitor.goto("/");
    await visitor.waitForTimeout(1500);
    await visitor.screenshot({ path: `pictures/hero-${width}.jpg`, type: "jpeg", quality: 80 });
    await noSideways(visitor, `home ${width}`);
    await visitor.context().close();
  }
});

test("list: with every number of articles", async ({ page, browser }) => {
  for (const count of [0, 1, 2, 3, 4, 12]) {
    await fillWebsite(page, rows(count));
    for (const width of count === 1 || count === 12 || count === 4 ? WIDTHS : [390, 768, 1280]) {
      const visitor = await newVisitor(browser, { width, height: width < 768 ? 760 : 900 });
      await visitor.goto("/blog");
      await noSideways(visitor, `list ${count} ${width}`);
      await shoot(visitor, `list-${count}-${width}`);
      if (count === 12 && (width === 390 || width === 1280)) {
        await visitor.goto("/blog?q=nothing-like-this");
        await shoot(visitor, `list-none-${width}`);
        await visitor.goto("/blog?page=2");
        await shoot(visitor, `list-page2-${width}`);
      }
      await visitor.context().close();
    }
  }
});

test("article: at every width, with the part beside it", async ({ page, browser }) => {
  await fillWebsite(page, rows(5));
  for (const width of WIDTHS) {
    const visitor = await newVisitor(browser, { width, height: width < 768 ? 760 : 800 });
    await visitor.goto("/blog/test-post-5");
    await noSideways(visitor, `article ${width}`);
    await shoot(visitor, `article-${width}`);
    if (width >= 1024) {
      for (const at of [0.35, 0.5, 0.62, 0.8]) {
        await visitor.evaluate(
          (part) => scrollTo({ top: document.body.scrollHeight * part, behavior: "instant" }),
          at,
        );
        await visitor.waitForTimeout(400);
        const sides = await visitor.evaluate(() => {
          const side = document.querySelector("main aside > div")!.getBoundingClientRect();
          const article = document.querySelector("main aside")!.getBoundingClientRect();
          const header = document.querySelector("header")!.getBoundingClientRect();
          return {
            top: side.top,
            bottom: side.bottom,
            end: article.bottom,
            header: header.bottom,
            height: innerHeight,
            now: document.querySelector("main aside [aria-current]")?.textContent,
          };
        });
        console.log(width, at, JSON.stringify(sides));
        expect.soft(sides.bottom, "ends with the article").toBeLessThanOrEqual(sides.end + 1);
        await visitor.screenshot({ path: `pictures/side-${width}-${at}.jpg`, type: "jpeg", quality: 70 });
      }
    }
    if (width === 390) {
      await visitor.locator("main summary").first().click();
      await visitor.waitForTimeout(400);
      await visitor.screenshot({ path: "pictures/contents-390.jpg", type: "jpeg", quality: 75 });
    }
    await visitor.context().close();
  }
});

test("speed: of the pages on a phone, with a slow line and processor", async ({ page, browser }) => {
  await fillWebsite(page, rows(1));
  for (const path of ["/", "/blog", "/blog/test-post-1"]) {
    const visitor = await newVisitor(browser, { width: 390, height: 760 });
    const line = await visitor.context().newCDPSession(visitor);
    await line.send("Network.enable");
    await line.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 204800,
      uploadThroughput: 96000,
    });
    await line.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await visitor.addInitScript(() => {
      const found = ((window as unknown as { vitals: object }).vitals = {
        lcp: 0,
        cls: 0,
        what: "",
        moved: [] as string[],
      });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          found.lcp = Math.round(entry.startTime);
          found.what = (entry as unknown as { element?: Element }).element?.tagName ?? "";
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as unknown as {
            value: number;
            sources: { node: Element | null; previousRect: DOMRect; currentRect: DOMRect }[];
          };
          found.cls += shift.value;
          found.moved.push(
            [
              Math.round(entry.startTime),
              shift.value.toFixed(3),
              ...shift.sources.map(
                ({ node, previousRect, currentRect }) =>
                  `${node?.nodeName}.${String(node?.className ?? node?.textContent).slice(0, 50)} ${previousRect.y | 0},${previousRect.height | 0}>${currentRect.y | 0},${currentRect.height | 0}`,
              ),
            ].join(" | "),
          );
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await visitor.goto(path, { waitUntil: "load" });
    await visitor.waitForTimeout(3000);
    console.log(
      "VITALS",
      path,
      JSON.stringify(await visitor.evaluate(() => (window as unknown as { vitals: object }).vitals)),
    );
    await visitor.context().close();
  }
});

test("panel: the blog pages", async ({ page }) => {
  test.setTimeout(300_000);
  await fillWebsite(page, rows(5));
  await signIn(page);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 760 : 900 });
    for (const [name, path] of [
      ["blog", "blog"],
      ["categories", "blog/categories"],
      ["edit", `blog/${postRow(3).id}`],
      ["preview", `preview/${postRow(3).id}`],
    ]) {
      await page.goto(`${SITE}/sgtadmin/${path}`);
      await page.waitForTimeout(800);
      await noSideways(page, `${name} ${width}`);
      await shoot(page, `admin-${name}-${width}`);
    }
  }
});
