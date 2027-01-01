import { expect, test } from "@playwright/test";
import {
  blogCategoryRow,
  emptyHands,
  fillWebsite,
  newVisitor,
  postRow,
  productRow,
  serviceRow,
} from "../support/website";

/** Temporary: pictures of an article for the review. The words are those that are public today. */
test("look", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const body = "## What is TDS, in simple words?\n\nStir a spoon of salt into a glass of water. The salt disappears, but it is still there. You can taste it.\n\nAll water has some salts and minerals in it, just like this. **TDS is the number that tells you how much.** A small number means few salts. A big number means many salts, and then the water tastes salty. In Gujarat many people call such water \"khara\".\n\nThe letters stand for \"total dissolved solids\", but you do not need to remember that. You measure TDS with a small meter and read the number on its screen.\n\n!! **Please remember one thing: TDS cannot tell you if water is safe.** The meter only measures salts. It cannot find germs. To know if your water is safe, have it tested.\n\n## Which TDS number is good for drinking water?\n\n| Number on your meter | What it means | What you can do |\n| --- | --- | --- |\n| Below 500 | Fine, as far as salts are concerned | You do not need an RO purifier just because of the salts. The water may still need a test for other things. |\n| 500 to 2,000 | More salts than recommended | Drink better water if you can get it, and have this water tested. The test shows what will help. |\n| Above 2,000 | Too many salts | Do not drink this water as it is. |\n\nAn RO purifier is a machine that presses water through a very fine filter. The filter holds back most of the salts.\n\nWhere do these numbers come from? The [Indian standard for drinking water](https://consumerhelpline.gov.in/public/assets/docs/bis/IS10500-2012.pdf) accepts up to 500. It allows up to 2,000 only where people have no other water. The World Health Organization gives no health limit for TDS. It [looks at the taste](https://cdn.who.int/media/docs/default-source/wash-documents/water-safety-and-quality/dwq-guidelines-4/gdwq_4ed_with_third-addenda_acceptability-aspects.pdf): water below about 600 generally tastes good, and above about 1,000 it gets more and more unpleasant.\n\nYour meter may show \"ppm\" or \"mg/L\" beside the number. For drinking water, you can read both as the same.\n\n## Why a low number can still mean bad water\n\nThe meter puts all the salts together into one number. It does not say which salts they are, and it does not see germs at all.\n\nSo water with a TDS of 150 can still make you ill, for example when the tank is dirty or a pipe leaks. The meter also cannot warn you about too much fluoride or nitrate. Only a laboratory can find those.\n\nHave your water tested in a laboratory if:\n\n- you drink water from a borewell\n- the water smells\n- the water looks cloudy\n\n## What is the TDS in Ahmedabad and Gandhinagar?\n\nIt depends on where your water comes from. Two official reports give numbers for the water under the ground here:\n\n| Place | TDS number | Who says so |\n| --- | --- | --- |\n| Gandhinagar district, May 2017 | 1,072 to 1,090 | [Central Ground Water Board](https://cgwb.gov.in/old_website/AQM/NAQUIM_REPORT/Gujarat/GANDHINAGAR.pdf) |\n| Bopal, Ghuma and Shela, before piped Narmada water came | 1,600 to 2,200 | [Ahmedabad Urban Development Authority](https://www.auda.org.in/uploads/Urban-Planning-and-Development-Practices-of-AUDA.pdf) |\n\nSome buildings mix piped water with borewell or tanker water. Then the number can change, and your neighbour's number may not be yours. So test the water at your own tap. You can read more about the water in [Ahmedabad](/ahmedabad) and in [Gandhinagar](/gandhinagar).\n\n## How to test TDS at home in four steps\n\nYou only need a small TDS meter.\n\n1. Fill a clean glass from the kitchen tap.\n2. Switch the meter on and hold its tip in the water. Wait until the number stops changing.\n3. If you have a purifier, do the same with the purified water.\n4. Write down the numbers and the date.\n\nDo this every month or two. If the number of your purified water keeps going up, the fine filter that holds back the salts may be getting old. Then it is time to look at [the parts inside the purifier](/blog/when-to-change-ro-filters-and-membrane).\n\n## Can the number be too low?\n\nAn RO purifier takes out most of the salts. It also takes out natural minerals such as calcium and magnesium. Water with very few minerals tastes flat to many people.\n\nThat is why our [home RO purifiers](/products/residential-ro) have a TDS controller. This small part sets how many minerals stay in your water.\n\n![Drinking water tap at a kitchen sink, with a compact RO purifier in the cabinet below](/images/products/under-counter-home-ro-purifier-kitchen.webp 1536x1024 \"A home RO purifier can stand under the sink. The drinking water comes from a small tap of its own.\")\n\n## What should you do now?\n\n- **Your number is below 500:** do not pay for an RO purifier only because of the salts. First find out what else is in your water.\n- **Your number is above 500:** an RO purifier can bring the salts down. Have the water tested before you buy, because the test shows which machine fits.\n- **You have white marks on the taps, or soap that does not foam:** that is a different problem, called hard water. For that [you need a water softener, not an RO purifier](/blog/ro-or-water-softener).\n\nNot sure what your number means? Send it to us and tell us where your water comes from. We will tell you what we would do.\n\n## How the water goes when a home has both\n\n!! Flow: Water comes in | Water softener | Taps, shower and geyser | RO purifier in the kitchen | Drinking and cooking\n\nThe softener stands first, on the main pipe, so all the water in the house is soft.\n\n| | RO purifier | Water softener |\n| --- | --- | --- |\n| What it is for | Drinking and cooking | Bathing, washing and the geyser |\n| The TDS number | Goes down a lot | Stays almost the same |\n\n!! **Warning:** a softener adds a little sodium to the water, and more, the harder the water was. If somebody at home has to eat less salt, ask your doctor.";
  const category = blogCategoryRow(1, { name: "Water Purifiers" });
  await fillWebsite(page, {
    products: [
      productRow(1, {
        name: "Residential RO Systems",
        images: [{ src: "/images/products/under-counter-home-ro-purifier-kitchen.webp", alt: "RO", fit: "cover" }],
      }),
      productRow(2, {
        name: "Water Softeners",
        images: [{ src: "/images/products/water-softener-plant-blue-vessels.webp", alt: "Softener", fit: "cover" }],
      }),
    ],
    services: [
      serviceRow(1, {
        name: "RO Water Purifier Sales & Service",
        images: [{ src: "/images/services/ro-water-purifier-filter-replacement.webp", alt: "Service", fit: "cover" }],
      }),
    ],
    blog_categories: [category],
    blog_posts: [
      postRow(1, {
        name: "What is TDS in water, and what level is good to drink?",
        short_description: "TDS is a number that tells you how much salt and minerals are in your water. Here is what a good number looks like, and what the number cannot tell you.",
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
        takeaways: ["TDS is a number that tells you how much salt and minerals are in your water.", "For drinking water, the Indian standard accepts a number up to 500. Up to 2,000 is allowed only where there is no other water.", "A good TDS number does not prove that water is safe. The meter cannot find germs.", "Do not buy an RO purifier because of this number alone. Have your water tested first."],
        related_product_ids: [productRow(1).id, productRow(2).id],
        related_service_ids: [serviceRow(1).id],
        faqs: [
          { question: "Does a good TDS number prove that water is safe?", answer: "No. The meter cannot find germs." },
          { question: "How often should I measure?", answer: "Every month or two." },
        ],
      }),
      postRow(2, { body: "One short paragraph." }),
    ],
  });
  const visitor = await newVisitor(browser);
  await visitor.emulateMedia({ reducedMotion: "reduce" });
  for (const width of process.env.LOOK === "before" ? [390, 1366] : [320, 390, 768, 1024, 1366, 1920]) {
    await visitor.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await visitor.goto("/blog/test-post-1");
    await visitor.evaluate(() => document.fonts.ready);
    await visitor.waitForLoadState("networkidle");
    expect(await visitor.evaluate(() => document.documentElement.scrollWidth), `at ${width}`).toBe(width);
    await visitor.screenshot({ path: `look/${width}.jpg`, type: "jpeg", quality: 80 });
    // Pictures further down load when they are reached.
    await visitor.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((done) => setTimeout(done, 60));
      }
    });
    await visitor.waitForLoadState("networkidle");
    await visitor.evaluate(() => window.scrollTo(0, 0));
    await visitor.waitForTimeout(400);
    await visitor.screenshot({ path: `look/${width}-full.jpg`, fullPage: true, type: "jpeg", quality: 70 });
  }
  await visitor.setViewportSize({ width: 1366, height: 900 });
  await visitor.goto("/blog/test-post-2");
  await visitor.screenshot({ path: "look/short.jpg", type: "jpeg", quality: 70 });
  await visitor.context().close();
  await emptyHands(page);
});

test("facts at 360", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const read = () =>
    page
      .getByRole("region", { name: "Key facts" })
      .locator("li span")
      .evaluateAll((all) => all.map((line) => `${line.textContent}:${line.getBoundingClientRect().height}`));
  console.log("GAP 8", await read());
  await page.addStyleTag({ content: "section[aria-label='Key facts'] li{gap:10px!important}" });
  console.log("GAP 10", await read());
});
