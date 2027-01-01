import { expect, test } from "@playwright/test";
import { findProblems } from "../support/phone-problems";

/**
 * Mobile first: these checks are part of every change to the site.
 * The four widths cover small Android phones up to large iPhones.
 */
const PHONES = [320, 375, 390, 414];
const PAGES = [
  "/",
  "/products",
  "/products/commercial-ro",
  "/products/industrial-ro",
  "/services",
  "/services/industrial-commercial-ro",
  "/projects",
  "/about",
  "/contact",
  "/blog",
  "/faqs",
  "/ahmedabad",
  "/gandhinagar",
  "/request-a-quote",
  "/privacy",
  "/does-not-exist",
];

test.use({ hasTouch: true, isMobile: true });

test("every page works on phones: no sideways scroll, readable text, easy to press", async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of PHONES) {
    await page.setViewportSize({ width, height: 740 });
    for (const path of PAGES) {
      await page.goto(path);
      expect(await findProblems(page), `${path} at ${width}px`).toEqual([]);
    }
  }
});

test("the whole photo of the hero is on the first screen, uncut, under two equal buttons", async ({
  page,
}) => {
  for (const width of PHONES) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/");
    const frame = page.locator(".hero-fill");
    const photo = (await frame.boundingBox())!;
    expect(photo.y + photo.height, `at ${width}px`).toBeLessThanOrEqual(640);
    // The frame has the shape of the photo, so nothing of it is cut.
    await expect(frame.locator("img")).toHaveJSProperty("complete", true);
    const shape = await frame
      .locator("img")
      .evaluate((image: HTMLImageElement) => image.naturalWidth / image.naturalHeight);
    // The smaller copies the server makes round their height, so a little room is left; 16:9 would be 0.27 off.
    expect(Math.abs(photo.width / photo.height - shape), `shape at ${width}px`).toBeLessThan(0.02);
    // "Request a quote" and "Call us" fill the row in two equal parts, their words on one line.
    const buttons = page.getByRole("main").locator("section").first().locator("a[data-slot=button]");
    const [quote, call] = await buttons.evaluateAll((all) =>
      all.map((button) => {
        const { x, y, width, height } = button.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    expect(Math.abs(quote.width - call.width), `widths at ${width}px`).toBeLessThan(1);
    expect(call.y, `one row at ${width}px`).toBe(quote.y);
    expect(call.x + call.width, `right edge at ${width}px`).toBeCloseTo(photo.x + photo.width, 0);
    for (const button of [quote, call]) {
      expect(button.height, `height at ${width}px`).toBeGreaterThanOrEqual(44);
      // A second line of words would make it higher.
      expect(button.height, `words on one line at ${width}px`).toBeLessThan(50);
    }
  }
});

test("the buttons under the cards stand in the middle", async ({ page }) => {
  for (const width of PHONES) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    const links = page.getByRole("link", { name: /^View all (products|services|work|questions)$/ });
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) {
      const box = (await link.boundingBox())!;
      const middle = box.x + box.width / 2;
      expect(Math.abs(middle - width / 2), `${await link.innerText()} at ${width}px`).toBeLessThan(1);
    }
  }
});

test("the four key facts keep their words on one line from 360px", async ({ page }) => {
  for (const width of [360, 375, 390, 414, 430, 440]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    const heights = await page
      .getByRole("region", { name: "Key facts" })
      .locator("li span")
      .evaluateAll((all) => all.map((line) => line.getBoundingClientRect().height));
    expect(Math.max(...heights), `at ${width}px`).toBeLessThan(22);
  }
});

test("cards of one kind share one picture size and one button size", async ({ page }) => {
  for (const width of PHONES) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    for (const name of ["Our products", "Our services"]) {
      const cards = page.getByRole("region", { name }).locator("li:has(h3)");
      const sizes = await cards.evaluateAll((all) =>
        all.map((card) =>
          [card.querySelector("div")!, ...card.querySelectorAll("a")]
            .map((part) => {
              const { width, height } = part.getBoundingClientRect();
              return `${Math.round(width)}x${Math.round(height)}`;
            })
            .join(" "),
        ),
      );
      expect(new Set(sizes).size, `${name} at ${width}px: ${sizes.join(" | ")}`).toBe(1);
    }
    const photos = await page
      .getByRole("region", { name: "Our work" })
      .getByRole("button")
      .evaluateAll((all) =>
        all
          .map((photo) => photo.getBoundingClientRect())
          .filter((box) => box.width > 0)
          .map((box) => (box.width / box.height).toFixed(2)),
      );
    expect(photos).toHaveLength(6);
    expect(new Set(photos).size, `project photos at ${width}px`).toBe(1);
  }
});

test("Call and WhatsApp stay in reach but never cover a form or the end of a page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  const bar = page.locator(".contact-bar");

  await page.goto("/");
  await expect(bar.getByRole("link", { name: "Call" })).toBeInViewport();
  await expect(bar.getByRole("link", { name: "WhatsApp" })).toBeInViewport();
  // Two small round buttons in the corners, with the page free between them.
  const [call, chat] = await bar.getByRole("link").evaluateAll((all) =>
    all.map((link) => {
      const { left, right, width, height } = link.getBoundingClientRect();
      return { left, right, width, height };
    }),
  );
  for (const { width, height } of [call, chat]) {
    expect(width).toBe(height);
    expect(width).toBeGreaterThanOrEqual(44);
    expect(width).toBeLessThanOrEqual(56);
  }
  expect(call.left).toBeLessThan(24);
  expect(chat.right).toBeGreaterThan(390 - 24);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const last = page.getByRole("contentinfo").getByRole("link", { name: "Privacy policy" });
  await expect(last).toBeInViewport();
  const [end, top] = [await last.boundingBox(), await bar.boundingBox()];
  expect(end!.y + end!.height).toBeLessThanOrEqual(top!.y);

  await page.goto("/contact");
  await page.getByLabel("Phone number").scrollIntoViewIfNeeded();
  await expect(bar).not.toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(bar).toBeInViewport();

  await page.goto("/request-a-quote");
  await expect(bar).toBeHidden();
});

// Skipped while the size finder is off the site. Put it back together with <CapacitySection />.
test.skip("scrolling past the size slider with a thumb does not change the size", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Water you need per hour" });
  await slider.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const box = (await slider.boundingBox())!;
  const [x, y] = [box.x + box.width * 0.8, box.y + box.height / 2];
  const touch = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", touchY?: number) =>
    touch.send("Input.dispatchTouchEvent", { type, touchPoints: touchY ? [{ x, y: touchY }] : [] });

  await send("touchStart", y);
  for (let step = 1; step <= 10; step++) await send("touchMove", y - step * 20);
  await send("touchEnd");
  await expect(slider).toHaveAttribute("aria-valuetext", "250 litres per hour");

  // A tap on the same place still chooses a size.
  await slider.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const again = (await slider.boundingBox())!;
  await page.touchscreen.tap(again.x + again.width * 0.8, again.y + again.height / 2);
  await expect(slider).not.toHaveAttribute("aria-valuetext", "250 litres per hour");
});

test("the open menu is not mixed up with the Call and WhatsApp bar", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator(".contact-bar")).toBeHidden();
  const menu = page.locator("#mobile-menu");
  await expect(menu.getByRole("link", { name: /^Call/ })).toBeVisible();
  // What the low line at the top leaves out on a phone.
  for (const name of ["info@shubhglobaltrade.com", "WhatsApp", "Instagram", "Facebook"])
    await expect(menu.getByRole("link", { name })).toBeAttached();
  await page.keyboard.press("Escape");
  await expect(page.locator(".contact-bar")).toBeVisible();
});
