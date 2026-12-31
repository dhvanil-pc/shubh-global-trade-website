import { expect, test, type Page } from "@playwright/test";

/**
 * Every page of the website and of the admin panel at nine widths, from a small phone to a large screen.
 * Each page is opened once and then made wider step by step, so the whole file takes about a minute.
 * mobile.spec.ts holds what is asked of phones only: size of text and buttons, the Call and WhatsApp bar.
 */
const WIDTHS = [320, 375, 390, 430, 768, 1024, 1366, 1440, 1920];
const SITE = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
const ID = "00000000-0000-4000-8000-0000000000";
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
const ADMIN_PAGES = [
  "",
  "/enquiries",
  "/enquiries?q=nobody",
  `/enquiries?open=${ID.slice(0, -10)}000000000101`,
  `/enquiries/${ID.slice(0, -10)}000000000101`,
  "/products",
  "/products/new",
  `/products/${ID}aa`,
  "/models",
  "/models/new",
  `/models/${ID}b4`,
  "/categories",
  "/services",
  "/services/new",
  "/projects",
  "/projects/new",
  `/projects/${ID}b1`,
  "/clients",
  "/clients/new",
  `/clients/${ID}b2`,
  "/blog",
  "/blog/new",
  `/blog/${ID}c1`,
  "/blog/categories",
  "/faqs",
  "/faqs/new",
  `/faqs/${ID}b3`,
  "/settings",
  "/seo",
  "/seo?part=products",
  `/seo?part=products&edit=${ID}aa`,
  "/seo?part=posts",
  "/seo?part=website",
  "/profile",
];

/** What does not fit: a page or a part that is too wide, cut text, broken words, text on text, uneven buttons. */
function findMisfits() {
  const problems = new Set<string>();
  const width = document.documentElement.clientWidth;
  const windows = document.querySelectorAll("dialog:modal");
  const top = windows[windows.length - 1] ?? document.body;
  const nameOf = (element: Element) =>
    `"${(element.getAttribute("aria-label") ?? element.textContent ?? "").trim().slice(0, 40)}"`;
  const isShown = (element: Element) =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    element.getBoundingClientRect().width > 1 &&
    !element.closest(".sr-only, [inert], [aria-hidden=true], svg, script, style, noscript, option, textarea");
  /** The nearest box around an element that hides or scrolls what does not fit. */
  const frameOf = (element: Element) => {
    for (let box: Element | null = element; box && box !== document.body; box = box.parentElement) {
      if (getComputedStyle(box).overflowX !== "visible") return box;
    }
    return null;
  };
  /** Parts that stay on the screen while the page moves under them. */
  const layerOf = (element: Element) => {
    for (let box: Element | null = element; box && box !== document.body; box = box.parentElement) {
      if (["fixed", "sticky", "absolute"].includes(getComputedStyle(box).position)) return box;
    }
    return null;
  };

  if (document.documentElement.scrollWidth > window.innerWidth) {
    const wide = [...document.querySelectorAll("body *")].filter(
      (element) => element.getBoundingClientRect().right > window.innerWidth + 0.5 && !frameOf(element),
    );
    problems.add(`the page scrolls sideways: ${wide.at(-1)?.outerHTML.slice(0, 200)}`);
  }

  const lines: { box: DOMRect; owner: Element }[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    const owner = text.parentElement!;
    if (!text.data.trim() || !isShown(owner)) continue;
    range.selectNodeContents(text);
    const { left, right } = range.getBoundingClientRect();
    const frame = frameOf(owner);
    const style = frame && getComputedStyle(frame);
    const isShortened = style?.textOverflow === "ellipsis" || (style?.webkitLineClamp ?? "none") !== "none";
    const edge = frame?.getBoundingClientRect();
    // Words for screen readers stand in a box of one pixel.
    if (edge && edge.width < 2) continue;
    if (!frame && (left < -1 || right > width + 1)) problems.add(`outside the screen: ${nameOf(owner)}`);
    if (
      edge &&
      style?.overflowX === "hidden" &&
      !isShortened &&
      (right > edge.right + 2 || left < edge.left - 2)
    )
      problems.add(`cut off: ${nameOf(owner)}`);
    if (!isShortened) for (const box of range.getClientRects()) if (box.width > 1) lines.push({ box, owner });
    // A web address may break anywhere.
    if (getComputedStyle(owner).wordBreak === "break-all") continue;
    for (const word of text.data.matchAll(/[^\s/@–-]{2,}/g)) {
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      const tops = [...range.getClientRects()].filter((box) => box.width > 1).map((box) => box.top);
      if (Math.max(...tops) - Math.min(...tops) > 8) problems.add(`broken word: ${word[0]}`);
    }
  }

  lines.sort((one, other) => one.box.top - other.box.top);
  lines.forEach(({ box, owner }, place) => {
    for (const next of lines.slice(place + 1)) {
      if (next.box.top > box.bottom - 5) break;
      const shared = Math.min(box.right, next.box.right) - Math.max(box.left, next.box.left);
      if (shared < 3 || owner.contains(next.owner) || next.owner.contains(owner)) continue;
      if (layerOf(owner) === layerOf(next.owner))
        problems.add(`text on text: ${nameOf(owner)} and ${nameOf(next.owner)}`);
    }
  });

  for (const button of top.querySelectorAll("a, button, input, select")) {
    if (!isShown(button)) continue;
    const box = button.getBoundingClientRect();
    if (!frameOf(button) && (box.left < -1 || box.right > width + 1))
      problems.add(`outside the screen: ${nameOf(button)}`);
    // Icons without words have no edge to compare.
    if (!button.textContent!.trim()) continue;
    const next = button.nextElementSibling;
    if (!button.matches("[data-slot=button]") || !next?.matches("[data-slot=button]") || !isShown(next))
      continue;
    const beside = next.getBoundingClientRect();
    const isOneRow =
      beside.left >= box.right - 1 && beside.top < box.bottom - 8 && beside.bottom > box.top + 8;
    if (isOneRow && (Math.abs(beside.height - box.height) > 1 || Math.abs(beside.top - box.top) > 1))
      problems.add(`uneven buttons: ${nameOf(button)} and ${nameOf(next)}`);
  }
  return [...problems];
}

async function checkWidths(page: Page, address: string) {
  await page.goto(address);
  await expect(page.locator("h1").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: width < 768 ? 760 : 900 });
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    expect.soft(await page.evaluate(findMisfits), `${address} at ${width}px`).toEqual([]);
  }
}

async function signIn(page: Page) {
  await page.goto(`${SITE}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
}

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

test("every public page fits at nine widths", async ({ page }) => {
  test.setTimeout(120_000);
  for (const path of PAGES) await checkWidths(page, path);
});

test("every admin page fits at nine widths", async ({ page }) => {
  test.setTimeout(180_000);
  await checkWidths(page, `${SITE}/sgtadmin/login`);
  await signIn(page);
  for (const path of ADMIN_PAGES) await checkWidths(page, `${SITE}/sgtadmin${path}`);
});

test("lists and their order fit with long names", async ({ page, request }) => {
  test.setTimeout(120_000);
  const names = [
    "Fully Automatic Industrial Reverse Osmosis Plant with Water Softener",
    "Commercial RO Systems",
    "औद्योगिक आरओ वाटर प्यूरीफायर प्लांट, गांधीनगर",
  ];
  try {
    const { tables } = await (await request.get(`${CONTROL}?rows=all`)).json();
    const like = (table: string, field: string) =>
      names.map((name, place) => ({
        ...tables[table][0],
        id: `${ID}c${place}`,
        slug: `item-${place}`,
        [field]: name,
      }));
    const rows = {
      products: like("products", "name"),
      clients: like("clients", "name"),
      projects: like("projects", "title"),
      faqs: like("faqs", "question"),
    };
    await request.post(CONTROL, { data: { rows } });
    await signIn(page);
    for (const path of ["/products", "/clients", "/projects", "/faqs"]) {
      await checkWidths(page, `${SITE}/sgtadmin${path}`);
      await page.setViewportSize({ width: 320, height: 760 });
      await page.getByRole("button", { name: "Change order" }).click();
      for (const width of [320, 375, 768]) {
        await page.setViewportSize({ width, height: 760 });
        expect.soft(await page.evaluate(findMisfits), `order of ${path} at ${width}px`).toEqual([]);
        const cards = page.locator("ol > li");
        await expect(cards).toHaveCount(names.length);
        const cut = await cards.evaluateAll((all) =>
          all.flatMap((card) => {
            const { left, right } = card.getBoundingClientRect();
            return [...card.querySelectorAll("button")]
              .map((button) => ({ button, box: button.getBoundingClientRect() }))
              .filter(({ box }) => box.width > 0 && (box.right > right + 1 || box.left < left - 1))
              .map(({ button }) => button.getAttribute("aria-label"));
          }),
        );
        expect.soft(cut, `buttons outside their card, ${path} at ${width}px`).toEqual([]);
      }
    }
  } finally {
    await request.post(CONTROL, { data: { rows: "first" } });
  }
});

test("doubled text on a small phone does not break words into letters", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  for (const path of ["/products/commercial-ro", "/services/industrial-commercial-ro"]) {
    await page.goto(path);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    await expect(page.getByRole("heading", { level: 2, name: /products/i }).last()).toBeVisible();
    const broken = (await page.evaluate(findMisfits)).filter((problem) =>
      /^broken word: .{2,8}$/.test(problem),
    );
    expect(broken, path).toEqual([]);
  }
});

test("the phone menu closes when the Tab key leaves it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto("/products");
  const button = page.getByRole("button", { name: "Open menu" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await page.locator("#mobile-menu a").last().focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#mobile-menu")).toBeHidden();
  await expect(page.getByRole("main").getByRole("link", { name: "Home" })).toBeFocused();
});

test("photo windows work on a very low screen", async ({ page }) => {
  /* A computer screen enlarged to 400%, as people with weak sight use it. */
  await page.setViewportSize({ width: 320, height: 256 });
  for (const path of ["/projects", "/products/commercial-ro"]) {
    await page.goto(path);
    await page.getByRole("main").getByRole("button", { name: /photo/i }).first().click();
    const dialog = page.locator("dialog[open]");
    const photo = dialog.locator("img").first();
    await expect(photo).toBeVisible();
    expect((await photo.boundingBox())!.height, path).toBeGreaterThan(120);
    const next = dialog.getByRole("button", { name: /next/i });
    await next.scrollIntoViewIfNeeded();
    await expect(next).toBeInViewport({ ratio: 0.9 });
    await next.click();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }
});
