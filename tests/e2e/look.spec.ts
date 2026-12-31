import { expect, test } from "@playwright/test";
import { blogCategoryRow, emptyHands, fillWebsite, newVisitor, postRow, productRow } from "../support/website";

/** Temporary: pictures of an article for the review. The words are those that are public today. */
test("look", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const body = `## First, what is TDS?

TDS is the amount of salts and minerals dissolved in your water. You cannot see these salts, but above a certain amount you can taste them.

In Gujarat many people simply say that the water is "khara".

!! **TDS alone cannot show that water is safe.** It is one number out of many in a water test.

## What TDS level is good for drinking water?

The Indian standard for drinking water gives two limits.

| Your reading | What it means | What to do next |
| --- | --- | --- |
| Below 500 | Within the acceptable limit for TDS | The salts alone are no reason to buy an RO purifier. |
| Above 2,000 | More than the standard permits | Do not use this water for drinking as it is. |

## How to test TDS at home

A small TDS meter is enough.

1. Fill a clean glass from the kitchen tap.
2. Switch the meter on, hold the tip in the water and wait until the number stands still.`;
  const category = blogCategoryRow(1, { name: "Water Purifiers" });
  await fillWebsite(page, {
    products: [productRow(1)],
    blog_categories: [category],
    blog_posts: [
      postRow(1, {
        name: "What is TDS in water, and what level is good to drink?",
        short_description:
          "TDS is the amount of salts and minerals dissolved in your water. Here is how to read the number on the meter, and what it cannot tell you.",
        body,
        image: {
          src: "/images/pages/water-testing-tds-hardness.jpg",
          alt: "Water test",
          width: 1200,
          height: 630,
        },
        category_id: category.id,
        author: "Shubh Global Trade",
        word_count: 745,
        takeaways: [
          "TDS is the amount of salts and minerals dissolved in water.",
          "The Indian standard accepts up to 500 mg/L. It permits up to 2,000 mg/L only where there is no other source.",
          "TDS alone cannot show that water is safe. A meter does not find germs.",
        ],
      }),
      postRow(2, { body: "One short paragraph." }),
    ],
  });
  const visitor = await newVisitor(browser);
  await visitor.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1024, 1366, 1920]) {
    await visitor.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await visitor.goto("/blog/test-post-1");
    await visitor.evaluate(() => document.fonts.ready);
    await visitor.waitForLoadState("networkidle");
    expect(await visitor.evaluate(() => document.documentElement.scrollWidth), `at ${width}`).toBe(width);
    await visitor.screenshot({ path: `look/${width}.jpg`, type: "jpeg", quality: 80 });
    await visitor.screenshot({ path: `look/${width}-full.jpg`, fullPage: true, type: "jpeg", quality: 70 });
  }
  await visitor.setViewportSize({ width: 1366, height: 900 });
  await visitor.goto("/blog/test-post-2");
  await visitor.screenshot({ path: "look/short.jpg", type: "jpeg", quality: 70 });
  await visitor.context().close();
  await emptyHands(page);
});
