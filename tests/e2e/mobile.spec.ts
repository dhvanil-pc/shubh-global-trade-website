import { expect, test, type Page } from "@playwright/test";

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
  "/request-a-quote",
  "/privacy",
  "/does-not-exist",
];

test.use({ hasTouch: true, isMobile: true });

/** Everything on the page that is too wide, too small to read or too small to press. */
function findProblems(page: Page) {
  return page.evaluate(() => {
    const problems: string[] = [];
    const isShown = (element: Element) => {
      const { width, height } = element.getBoundingClientRect();
      return width > 1 && height > 1 && getComputedStyle(element).visibility !== "hidden";
    };
    const nameOf = (element: Element) =>
      (element.getAttribute("aria-label") ?? element.textContent ?? "").trim().slice(0, 40);

    if (document.documentElement.scrollWidth > window.innerWidth) problems.push("scrolls sideways");

    // Links in running text and names that repeat a button are exempt; everything else needs 44px.
    const isExempt = (element: Element) =>
      element.closest("p, h2, h3, .sr-only, [aria-hidden=true]") || element.classList.contains("sr-only");
    for (const control of document.querySelectorAll("a, button, summary, input, select, textarea")) {
      if (!isShown(control) || isExempt(control)) continue;
      const { height } = control.getBoundingClientRect();
      if (height < 43.5) problems.push(`hard to press (${Math.round(height)}px): ${nameOf(control)}`);
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement!;
      if (!walker.currentNode.textContent!.trim() || !isShown(parent)) continue;
      if (parent.closest("svg, script, style, noscript, .sr-only")) continue;
      const size = parseFloat(getComputedStyle(parent).fontSize);
      if (size < 13.9) problems.push(`hard to read (${size}px): ${nameOf(parent)}`);
    }
    return [...new Set(problems)];
  });
}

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

test("the photo of the hero starts on the first screen", async ({ page }) => {
  for (const width of PHONES) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/");
    const photo = (await page.locator(".hero-fill").boundingBox())!;
    expect(photo.y, `at ${width}px`).toBeLessThan(460);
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
      .getByRole("region", { name: "Completed projects" })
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
  await expect(page.locator("#mobile-menu").getByRole("link", { name: /^Call/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".contact-bar")).toBeVisible();
});
