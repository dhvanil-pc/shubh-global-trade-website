import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Page, type Response } from "@playwright/test";
import { newVisitor, takeTimeToType, useOwnAddress } from "../support/website";

const CONNECTED = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
/** The spam check ignores forms sent sooner than a person could type. */
const TYPING_TIME = 2700;
/** A setting of the library that checks the forms (src/schemas/inquiry.ts). It stands in no other script. */
const RULES = "jitless";

const setStub = (request: APIRequestContext, data: object) => request.post(CONTROL, { data });
const readStub = async (request: APIRequestContext) => (await request.get(CONTROL)).json();

async function fillQuote(page: Page) {
  await page.getByLabel("Size or capacity").fill("250 LPH");
  await page.getByLabel("Where do you need it?").fill("Sargasan");
  await page.getByLabel("Name", { exact: true }).fill("Test <b>Person</b>");
  await page.getByLabel("Phone number").fill("98765 43210");
}

test("quote form explains mistakes and moves to the first one", async ({ page }) => {
  await page.goto("/request-a-quote");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Choose what you need.")).toBeVisible();
  await expect(page.getByText("Enter the city or area.")).toBeVisible();
  await expect(page.getByLabel("What do you need?")).toBeFocused();
  await page.getByLabel("Phone number").fill("123");
  await expect(page.getByText("Enter a valid phone number")).toBeVisible();
});

test("the rules of a form arrive with its first field, not with the page", async ({ page }) => {
  for (const path of ["/contact", "/request-a-quote"]) {
    const scripts: Promise<string>[] = [];
    const collect = (response: Response) => {
      if (response.request().resourceType() === "script") scripts.push(response.text().catch(() => ""));
    };
    page.on("response", collect);
    const hasRules = async () => (await Promise.all(scripts)).some((text) => text.includes(RULES));
    await page.goto(path, { waitUntil: "networkidle" });
    expect(scripts.length, path).toBeGreaterThan(3);
    expect(await hasRules(), path).toBe(false);
    await page.getByLabel("Name", { exact: true }).focus();
    await expect.poll(hasRules, path).toBe(true);
    page.off("response", collect);
  }
});

test("without email settings the form says it was not sent", async ({ page }) => {
  await page.goto("/request-a-quote?item=commercial-ro");
  await expect(page.getByLabel("What do you need?")).toHaveValue("Commercial RO Systems");
  await fillQuote(page);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  const alert = page.locator("form").getByRole("alert");
  await expect(alert).toContainText("Your message was not sent");
  await expect(alert.getByRole("link", { name: /Call/ })).toBeVisible();
  await expect(page.getByLabel("Size or capacity")).toHaveValue("250 LPH");
});

test("contact and quote forms are stored and sent by email", async ({ page, request }) => {
  await setStub(request, { emailFails: false, databaseFails: false, emails: [], writes: [] });
  await useOwnAddress(page);
  await page.goto(`${CONNECTED}/contact`);
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Phone number").fill("+91 98765 43210");
  await page.getByLabel("Email address").fill("person@example.com");
  await page.getByLabel("How can we help?").fill("Our softener needs new resin.");
  await takeTimeToType(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your message was sent")).toBeVisible();

  await page.goto(`${CONNECTED}/request-a-quote?item=database-only-product`);
  await fillQuote(page);
  await takeTimeToType(page);
  const button = page.getByRole("button", { name: "Send enquiry" });
  await button.click();
  await expect(page.getByText("Your message was sent")).toBeVisible();

  // The email goes out after the visitor has the answer.
  await expect.poll(async () => (await readStub(request)).emails.length).toBe(2);
  const { emails, writes } = await readStub(request);
  expect(writes).toMatchObject([
    { method: "POST", table: "enquiries", body: { kind: "contact", name: "Test Person" } },
    {
      method: "POST",
      table: "enquiries",
      body: { kind: "quote", item: "Database Only Product", capacity: "250 LPH", location: "Sargasan" },
    },
  ]);
  // Only what the visitor wrote is stored. The status and notes belong to the admin.
  expect(Object.keys(writes[1].body)).not.toContain("status");
  expect(emails[0]).toMatchObject({
    to: ["inbox@example.com", "second@example.com"],
    reply_to: "person@example.com",
  });
  expect(emails[1].subject).toBe("Enquiry: Database Only Product");
  expect(emails[1].text).toContain("Capacity: 250 LPH");
  expect(emails[1].html).toContain("Test &lt;b&gt;Person&lt;/b&gt;");
});

test("a model of the Product Range is not in the list, but the form still names it", async ({ page }) => {
  await page.goto(`${CONNECTED}/request-a-quote?item=00000000-0000-4000-8000-0000000000b4`);
  const need = page.getByLabel("What do you need?");
  await expect(need).toHaveValue("Database Only Product");
  await expect(need).not.toContainText("Database Only Model 100 LPH");
  await expect(page.getByLabel("Anything else we should know?")).toHaveValue(
    "I am asking about Database Only Model 100 LPH.",
  );
});

test("one of the two ways is enough, but nothing is reported as sent when both fail", async ({
  page,
  request,
}) => {
  const alert = page.locator("form").getByRole("alert");
  const send = () => page.getByRole("button", { name: "Send enquiry" }).click();
  const openForm = async () => {
    await page.goto(`${CONNECTED}/request-a-quote?item=database-only-product`);
    await fillQuote(page);
    await takeTimeToType(page);
  };
  try {
    await useOwnAddress(page);
    await setStub(request, { emailFails: true, databaseFails: true, emails: [], writes: [] });
    await openForm();
    await send();
    await expect(alert).toContainText("could not confirm");

    await setStub(request, { emailFails: false });
    await send();
    await expect(page.getByText("Your message was sent")).toBeVisible();
    expect((await readStub(request)).emails).toHaveLength(1);

    // A form that is filled in by a program is neither stored nor sent.
    await setStub(request, { databaseFails: false, emails: [], writes: [] });
    await openForm();
    await page.locator('input[name="website"]').fill("https://spam.example", { force: true });
    await send();
    await expect(alert).toContainText("could not confirm");
    expect(await readStub(request)).toMatchObject({ emails: [], writes: [] });
  } finally {
    await setStub(request, { emailFails: false, databaseFails: false });
  }
});

test("a phone with a wrong clock, or a form left open for days, can still send", async ({
  browser,
  request,
}) => {
  await setStub(request, { emails: [], writes: [] });
  const DAY = 24 * 3_600_000;
  for (const shift of [30_000, -3 * DAY]) {
    const page = await newVisitor(browser);
    await page.addInitScript((ms) => {
      const now = Date.now.bind(Date);
      Date.now = () => now() + ms;
    }, shift);
    await page.goto(`${CONNECTED}/contact`);
    await page.getByLabel("Name", { exact: true }).fill("Test Person");
    await page.getByLabel("Phone number").fill("98765 43210");
    await page.getByLabel("How can we help?").fill("Our softener needs new resin.");
    // Here the test really waits, so that the time a person needs is enough for the website.
    await page.waitForTimeout(TYPING_TIME);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Your message was sent"), `${shift} ms`).toBeVisible();
    await page.context().close();
  }
  expect((await readStub(request)).writes).toHaveLength(2);
});

test("the database wins over the saved copy", async ({ page, request }) => {
  await page.goto(`${CONNECTED}/products`);
  await expect(page.getByRole("link", { name: "Database Only Product", exact: true }).first()).toBeVisible();
  await expect(page.getByText("Commercial RO Systems")).toHaveCount(0);
  expect((await request.get(`${CONNECTED}/products/commercial-ro`)).status()).toBe(404);
  await page.goto(`${CONNECTED}/services`);
  await expect(page.getByText(/No services are listed/)).toBeVisible();
});

test("settings, projects, clients, questions and search texts come from the database", async ({ page }) => {
  await page.goto(CONNECTED);
  await expect(page.getByRole("link", { name: "+91 98000 00001", exact: true }).first()).toBeVisible();
  await expect(page.getByText("Database Only Project").first()).toBeVisible();
  await expect(page.getByText("Database Only Client").first()).toBeVisible();
  await expect(page.getByText("Is this question from the database?")).toBeVisible();
  await expect(page.getByText("Kishor Classes")).toHaveCount(0);
  await page.goto(`${CONNECTED}/contact`);
  await expect(page.getByRole("main")).toContainText("1 Test Road");
  await expect(page.getByRole("main")).toContainText("10:00 AM to 5:00 PM");
  await expect(page.getByText("visit our shop in 1 Test Road, Testnagar.")).toBeVisible();
  await page.goto(`${CONNECTED}/projects`);
  await expect(page.getByRole("heading", { name: "Test projects" })).toBeVisible();
  await page.goto(`${CONNECTED}/about`);
  await expect(page.getByText("Database Water Company supplies")).toBeVisible();
  await expect(page).toHaveTitle("Database about title");
});

test("admin is locked without setup and without a login", async ({ page }) => {
  for (const path of [
    "/sgtadmin",
    "/sgtadmin/products",
    "/sgtadmin/products/new",
    "/sgtadmin/services",
    "/sgtadmin/categories",
    "/sgtadmin/enquiries",
    "/sgtadmin/projects",
    "/sgtadmin/clients",
    "/sgtadmin/blog",
    "/sgtadmin/faqs",
    "/sgtadmin/settings",
    "/sgtadmin/seo",
    "/sgtadmin/profile",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "The admin panel is not set up yet" })).toBeVisible();
    await page.goto(`${CONNECTED}${path}`);
    await expect(page.getByRole("heading", { name: "SGT Admin" })).toBeVisible();
  }
  await page.getByLabel("Email address").fill("someone@example.com");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("The email address or password is not correct.")).toBeVisible();
});

test("the quote window sends an enquiry and leaves the visitor where they were", async ({
  page,
  request,
}) => {
  await setStub(request, { emailFails: false, databaseFails: false, emails: [], writes: [] });
  // A visitor of its own: the tests before this one may have used up the messages one visitor may send.
  await useOwnAddress(page);
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto(`${CONNECTED}/products/database-only-product`);
  const link = page.getByRole("link", { name: "Enquire now about Database Only Product" }).first();
  await link.scrollIntoViewIfNeeded();
  const scrolled = () => page.evaluate(() => Math.round(window.scrollY));
  const before = await scrolled();
  await link.click();

  const window_ = page.getByRole("dialog", { name: "Request a quote" });
  await expect(window_.getByLabel("What do you need?")).toHaveValue("Database Only Product");
  // Full screen on a phone, with the page behind it held still.
  expect(await window_.boundingBox()).toMatchObject({ x: 0, y: 0, width: 390, height: 740 });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe("hidden");
  expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(window_).toBeHidden();
  await expect(link).toBeFocused();
  expect(await scrolled()).toBe(before);

  await link.click();
  await window_.getByRole("button", { name: "Send enquiry" }).click();
  await expect(window_.locator("[aria-invalid=true]").first()).toBeFocused();
  await fillQuote(page);
  await takeTimeToType(page);
  await window_.getByRole("button", { name: "Send enquiry" }).click();
  await expect(window_.getByText("Your message was sent")).toBeVisible();
  expect((await readStub(request)).writes).toMatchObject([
    { method: "POST", table: "enquiries", body: { kind: "quote", item: "Database Only Product" } },
  ]);
  await window_.getByRole("button", { name: "Close" }).click();
  expect(await scrolled()).toBe(before);
  // The next time, the form is empty again.
  await link.click();
  await expect(window_.getByLabel("Name", { exact: true })).toHaveValue("");
});

test("the models of the Product Range are cards of one size, however many there are", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  await page.goto(`${CONNECTED}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  /** The website keeps what it has read until something is saved. */
  const showOnWebsite = async (rows: object | "first") => {
    await setStub(request, { rows });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${CONNECTED}/sgtadmin/clients`);
    await page.getByRole("switch").first().click();
    await expect(page.getByText(/is now hidden/)).toBeVisible();
  };
  const { tables } = await (await request.get(`${CONTROL}?rows=product_models`)).json();
  const range = page.getByRole("region", { name: "Product Range" });
  const cards = range.locator("ul").first().locator("> li");
  const sizes = [new Set<number>(), new Set<number>(), new Set<number>()];
  try {
    /* How many models, and how many of them stand beside each other at 390, 768 and 1366px. */
    for (const [count, ...beside] of [[0], [1, 1, 1, 1], [2, 1, 2, 2], [3, 1, 3, 3], [5, 1, 3, 3]]) {
      const product_models = Array.from({ length: count }, (_, index) => ({
        ...tables.product_models[0],
        id: `00000000-0000-4000-8000-00000000070${index}`,
        name: `Model ${index + 1}`,
        sort_order: index,
      }));
      await showOnWebsite({ product_models });
      for (const [step, width] of [390, 768, 1366].entries()) {
        const where = `${count} models at ${width}px`;
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`${CONNECTED}/products/database-only-product`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(range, where).toHaveCount(count === 0 ? 0 : 1);
        await expect(cards, where).toHaveCount(count);
        if (count === 0) continue;
        const boxes = await cards.evaluateAll((all) =>
          all.map((card) => {
            const [photo, words] = [card.children[0], card.children[1]].map((part) =>
              part.getBoundingClientRect(),
            );
            const { top, width } = card.getBoundingClientRect();
            return {
              width: Math.round(width),
              top: Math.round(top),
              isBeside: words.left >= photo.right,
              isBelow: words.top >= photo.bottom,
            };
          }),
        );
        expect(boxes.filter(({ top }) => top === boxes[0].top).length, where).toBe(beside[step]);
        // The words stand beside the photo on a phone and under it on wider screens, never over it.
        expect(
          boxes.every(({ isBeside, isBelow }) => (width < 640 ? isBeside : isBelow)),
          where,
        ).toBe(true);
        for (const box of boxes) sizes[step].add(box.width);
      }
    }
    for (const widths of sizes) expect([...widths]).toHaveLength(1);
  } finally {
    await showOnWebsite("first");
  }
});
