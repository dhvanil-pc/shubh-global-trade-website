import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { findProblems } from "../support/phone-problems";

/** The site connected to the stand-in database, which holds one published product. */
const SITE = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
const PRODUCT = "Database Only Product";
const ID = "00000000-0000-4000-8000-0000000000";
const EDIT = `/sgtadmin/products/${ID}aa`;
const ENQUIRY = "/sgtadmin/enquiries/00000000-0000-4000-8000-000000000101";
const SCREENS = [
  "/sgtadmin",
  "/sgtadmin/products",
  "/sgtadmin/products/new",
  EDIT,
  "/sgtadmin/models",
  "/sgtadmin/models/new",
  `/sgtadmin/models/${ID}b4`,
  "/sgtadmin/services",
  "/sgtadmin/services/new",
  "/sgtadmin/categories",
  "/sgtadmin/enquiries",
  "/sgtadmin/enquiries?q=nobody",
  ENQUIRY,
  "/sgtadmin/projects",
  "/sgtadmin/projects/new",
  `/sgtadmin/projects/${ID}b1`,
  "/sgtadmin/clients",
  `/sgtadmin/clients/${ID}b2`,
  "/sgtadmin/faqs",
  `/sgtadmin/faqs/${ID}b3`,
  "/sgtadmin/settings",
  "/sgtadmin/seo",
  "/sgtadmin/profile",
];

async function signIn(page: Page) {
  await page.goto(`${SITE}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
}

/** Website Settings starts with every section closed. */
async function openSections(page: Page) {
  await expect(page.locator("form fieldset").first()).toBeEnabled();
  for (let left = await page.locator("form details:not([open])").count(); left > 0; left--) {
    await page.locator("form details:not([open]) > summary").first().click();
  }
  await expect(page.locator("form details:not([open])")).toHaveCount(0);
}

const forgetWrites = (request: APIRequestContext) => request.post(CONTROL, { data: { writes: [] } });
const readWrites = async (request: APIRequestContext) =>
  (await (await request.get(CONTROL)).json()).writes as { method: string; table: string; body: unknown }[];

test("every admin screen works on phones and is accessible", async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signIn(page);
  for (const path of SCREENS) {
    await page.setViewportSize({ width: 390, height: 740 });
    await page.goto(`${SITE}${path}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((violation) => `${path}: ${violation.id}`)).toEqual([]);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await findProblems(page), `${path} at ${width}px`).toEqual([]);
    }
    if (path === "/sgtadmin/settings") {
      await openSections(page);
      const opened = await new AxeBuilder({ page }).analyze();
      expect(opened.violations.map((violation) => `${path} open: ${violation.id}`)).toEqual([]);
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 740 });
        expect(await findProblems(page), `${path} open at ${width}px`).toEqual([]);
      }
    }
  }
});

test("the switch hides a product at once and Undo shows it again", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products`);
  await forgetWrites(request);
  await page.getByRole("switch", { name: `Show ${PRODUCT} on the website` }).click();
  await expect(page.getByText(`${PRODUCT} is now hidden.`)).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText(`${PRODUCT} is now on the website.`)).toBeVisible();
  expect((await readWrites(request)).map((write) => write.body)).toEqual([
    { is_published: false },
    { is_published: true },
  ]);
});

test("the dashboard shows enquiries, recent changes and no warnings", async ({ page }) => {
  await signIn(page);
  await expect(page).toHaveTitle("Dashboard | SGT Admin");
  await expect(page.getByRole("link", { name: "SGT Admin, go to the dashboard" })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByText("An overview of your website and customer enquiries.")).toBeVisible();
  await expect(main.getByRole("link", { name: "View Website" })).toHaveAttribute("href", "/");
  await expect(main.getByRole("link", { name: "New Enquiries 1 Latest 23 Nov" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Monthly Enquiries 7 16 last month" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Published Products 1 None hidden" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Published Services 0 None yet" })).toBeVisible();
  for (const [name, path] of [
    ["Add Product", "/products/new"],
    ["Add Service", "/services/new"],
    ["Add Project", "/projects/new"],
    ["View Enquiries", "/enquiries"],
    ["View all new enquiries", "/enquiries?status=new"],
    [`${PRODUCT} 22 requests`, `/enquiries?q=${encodeURIComponent(PRODUCT)}`],
    ["FAQs 1 hidden, 1 on website", "/faqs"],
  ])
    await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("href", `/sgtadmin${path}`);
  await expect(main.getByText(/^7 enquiries in total\. Busiest day: .+, with 5\.$/)).toBeVisible();
  await expect(main.getByRole("table", { name: "Enquiries on each day" }).getByRole("row")).toHaveCount(31);
  await expect(main.getByRole("link", { name: "Call Visitor 01, +91 98765 43200" })).toHaveAttribute(
    "href",
    "tel:+919876543200",
  );
  await expect(main.getByText("About Words in Google changed")).toBeVisible();
  await expect(main.getByText(/attention/i)).toHaveCount(0);
  await main.getByText("Help: short steps for everyday tasks").click();
  await expect(main.getByText("Press the switch beside the item.")).toBeVisible();
  // The whole row opens the enquiry, also a press on the date under the name.
  const name = main.getByRole("link", { name: "Open the enquiry from Visitor 01" });
  await name.scrollIntoViewIfNeeded();
  const box = (await name.boundingBox())!;
  await page.mouse.click(box.x + 10, box.y + box.height + 30);
  await expect(page).toHaveURL(`${SITE}${ENQUIRY}`);
});

test("a waiting person is marked as contacted on the dashboard, and Undo puts them back", async ({
  page,
  request,
}) => {
  await signIn(page);
  await forgetWrites(request);
  await page.getByRole("button", { name: "Mark as Contacted: Visitor 01" }).click();
  await expect(page.getByText("Visitor 01 is marked as contacted.")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Visitor 01 is waiting for an answer again.")).toBeVisible();
  expect(await readWrites(request)).toMatchObject([
    { table: "enquiries", body: { status: "contacted" } },
    { table: "enquiries", body: { status: "new" } },
  ]);
});

test("the menu can be made small, and stays so", async ({ page }) => {
  await signIn(page);
  const side = page.getByRole("navigation", { name: "Admin" });
  const products = side.getByRole("link", { name: "Products", exact: true });
  const wide = (await products.boundingBox())!.width;
  await page.getByRole("button", { name: "Make the menu small" }).click();
  await expect.poll(async () => (await products.boundingBox())!.width).toBeLessThan(wide / 2);
  // Without the arrows, Product Range always shows. Every page keeps its name for a screen reader.
  await expect(side.getByRole("link", { name: "Product Range" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Open the menu" })).toBeVisible();
  expect((await products.boundingBox())!.width).toBeLessThan(wide / 2);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((violation) => violation.id)).toEqual([]);
  await page.getByRole("button", { name: "Open the menu" }).click();
  await expect.poll(async () => (await products.boundingBox())!.width).toBe(wide);
});

test("the menu has every page, also on a phone", async ({ page }) => {
  await signIn(page);
  const pages = [
    "Dashboard",
    "Enquiries",
    "Products",
    "Product Range",
    "Categories",
    "Services",
    "Projects",
    "Clients",
    "FAQs",
    "Website Settings",
    "SEO Settings",
  ];
  const side = page.getByRole("navigation", { name: "Admin" });
  // Product Range stays folded away until the arrow beside Products is pressed.
  await expect(side.getByRole("link", { name: "Product Range" })).toHaveCount(0);
  await side.getByRole("button", { name: "Show Product Range" }).click();
  await expect(side.getByRole("link")).toHaveText(pages.map((name) => new RegExp(`^${name}`)));
  await expect(side.getByRole("link", { name: "Enquiries 1 new" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Admin Profile" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 740 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  for (const name of [...pages, "Admin Profile"])
    await expect(menu.getByRole("link", { name })).toBeInViewport();
  await menu.getByRole("link", { name: "FAQs" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "FAQs" })).toBeVisible();
  await expect(menu).toBeHidden();
});

test("the side menu fits a low window and nothing overlaps", async ({ page }) => {
  await signIn(page);
  await page.setViewportSize({ width: 1280, height: 620 });
  const side = page.getByRole("navigation", { name: "Admin" });
  const brand = (await page.getByRole("link", { name: "SGT Admin, go to the dashboard" }).boundingBox())!;
  const first = (await side.getByRole("link", { name: "Dashboard" }).boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(brand.y + brand.height);
  expect(await side.evaluate((nav) => nav.scrollHeight <= nav.clientHeight)).toBe(true);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeInViewport({ ratio: 1 });
  // Lower still: only the list scrolls, the name and "Sign out" stay in place.
  await page.setViewportSize({ width: 1280, height: 480 });
  await expect(page.getByRole("button", { name: "Sign out" })).toBeInViewport({ ratio: 1 });
});

test("fields have one edge when they are used", async ({ page }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products/new`);
  for (const css of ["input[name=name]", "textarea[name=shortDescription]", "select[name=categoryId]"]) {
    const field = page.locator(css);
    // A form is locked until the page is ready, and a locked field cannot take the focus.
    await expect(field).toBeEnabled();
    await field.focus();
    await expect(field).toHaveCSS("outline-width", "2px");
    await expect(field).toHaveCSS("outline-color", "rgb(10, 86, 164)");
    await expect(field).toHaveCSS("outline-offset", "-2px");
    await expect(field).toHaveCSS("border-radius", "6px");
    await expect(field).toHaveCSS("box-shadow", "none");
  }
});

test("a line shows that the next page is loading", async ({ page }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/enquiries`);
  await page.waitForLoadState("networkidle");
  const line = page.locator(".page-progress");
  await expect(line).toBeHidden();
  await page.route("**/*", async (route) => {
    if (route.request().headers().rsc) await new Promise((done) => setTimeout(done, 1200));
    await route.continue();
  });
  await page.getByRole("main").getByRole("link", { name: "Closed", exact: true }).click();
  await expect(line).toBeVisible();
  await page.waitForURL(/status=closed/);
  await expect(line).toBeHidden();
});

test("enquiries: pages, filter, search, status with Undo, and a note", async ({ page, request }) => {
  await signIn(page);
  const main = page.getByRole("main");
  await page.goto(`${SITE}/sgtadmin/enquiries`);
  await expect(main.getByText("1 to 20 of 23")).toBeVisible();
  await main.getByRole("link", { name: "Older" }).click();
  await expect(main.getByText("21 to 23 of 23")).toBeVisible();
  await main.getByRole("link", { name: "New (1)", exact: true }).click();
  const names = main.getByRole("heading", { level: 2 });
  await expect(names).toHaveText(["Visitor 01"]);
  await main.getByRole("link", { name: "All", exact: true }).click();
  await expect(main.getByText("1 to 20 of 23")).toBeVisible();
  await main.getByLabel("Search enquiries").fill("98765 43207");
  await page.keyboard.press("Enter");
  await expect(main.getByText('1 found for "98765 43207"')).toBeVisible();
  await expect(names).toHaveText(["Visitor 08"]);
  await main.getByLabel("Search enquiries").fill("Visitor 23");
  await main.getByRole("button", { name: "Search", exact: true }).click();
  await expect(names).toHaveText(["Visitor 23"]);
  await main.getByRole("link", { name: "Show all enquiries" }).click();
  await expect(main.getByText("1 to 20 of 23")).toBeVisible();

  await page.goto(`${SITE}${ENQUIRY}`);
  await forgetWrites(request);
  await expect(main.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+919876543200");
  await expect(main.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /wa\.me\/919876543200/);
  await expect(main.getByText("After you have talked, press Contacted.")).toBeVisible();
  await main.getByRole("button", { name: "Contacted" }).click();
  await expect(page.getByText('This enquiry is now marked "Contacted".')).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText('This enquiry is now marked "New".')).toBeVisible();
  await main.getByRole("textbox", { name: "New note" }).fill("Call back on Monday");
  await main.getByRole("button", { name: "Save Note" }).click();
  await expect(page.getByText("Your note is saved.")).toBeVisible();
  expect((await readWrites(request)).map((write) => write.body)).toEqual([
    { status: "contacted" },
    { status: "new" },
    { enquiry_id: ENQUIRY.split("/").at(-1), text: "Call back on Monday" },
  ]);
});

test("one enquiry: call, mark and read without searching", async ({ page }) => {
  await signIn(page);
  const main = page.getByRole("main");
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(`${SITE}${ENQUIRY}`);
  const status = main.getByRole("group", { name: "Status" });
  const bar = (await page.getByRole("navigation", { name: "Admin" }).boundingBox())!;
  // What to do and what they need, all on the first screen of a phone.
  for (const part of [
    main.getByRole("link", { name: "Call" }),
    status,
    main.getByText("Database Only Product").first(),
  ]) {
    const box = (await part.boundingBox())!;
    expect(box.y + box.height).toBeLessThan(bar.y);
  }
  await expect(main.getByRole("link", { name: "Email", exact: true })).toHaveAttribute(
    "href",
    /^mailto:visitor@example\.com\?subject=Your%20enquiry/,
  );
  // On the smallest phone no word breaks in the middle.
  await page.setViewportSize({ width: 320, height: 568 });
  for (const button of await status.getByRole("button").all())
    expect((await button.boundingBox())!.height).toBeLessThan(46);
  // The message about the status does not lie over the note while the owner writes.
  await page.setViewportSize({ width: 1366, height: 768 });
  await status.getByRole("button", { name: "Closed" }).click();
  const message = page.getByText('This enquiry is now marked "Closed".');
  await expect(message).toBeVisible();
  await main.getByRole("textbox", { name: "New note" }).focus();
  await expect(message).toBeHidden();
});

test("one enquiry: copying, the ones beside it, and an answer that is missing", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: SITE });
  await signIn(page);
  const main = page.getByRole("main");
  await page.goto(`${SITE}${ENQUIRY}`);
  await main.getByRole("button", { name: "Copy phone number" }).click();
  await expect(main.getByText("The phone number is copied.")).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("+91 98765 43200");
  await main.getByRole("button", { name: "Copy email address" }).click();
  await expect(main.getByText("The email address is copied.")).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("visitor@example.com");

  // The newest is the first one. "Next" goes down the list.
  await expect(main.getByRole("button", { name: "Previous" })).toBeDisabled();
  await main.getByRole("link", { name: "Next enquiry, from Visitor 02" }).click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Visitor 02");
  // This one came from the contact form, without a product: no empty line for it.
  await expect(main.getByText("Product or service")).toHaveCount(0);
  await expect(main.getByText("Earlier changes to this enquiry were not recorded.")).toBeVisible();
  await main.getByRole("link", { name: "Previous enquiry, from Visitor 01" }).click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Visitor 01");
});

test("enquiries keep working with a database that is not updated yet", async ({ page, request }) => {
  await signIn(page);
  await request.post(CONTROL, { data: { isOldDatabase: true } });
  try {
    await page.goto(`${SITE}/sgtadmin/enquiries`);
    await expect(page.getByText("1 to 20 of 23")).toBeVisible();
    await page.goto(`${SITE}${ENQUIRY}`);
    await expect(page.getByRole("link", { name: "Call" })).toBeVisible();
    const status = page.getByRole("group", { name: "Status" });
    await expect(status.getByRole("button")).toHaveText(["New", "Contacted", "Closed"]);
    await expect(page.getByRole("heading", { name: "Internal Notes" })).toHaveCount(0);
  } finally {
    await request.post(CONTROL, { data: { isOldDatabase: false } });
  }
});

test("people can be called and written to from the lists", async ({ page }) => {
  await signIn(page);
  const main = page.getByRole("main");
  await page.goto(`${SITE}/sgtadmin/enquiries`);
  // Typed without +91: the number and both links are complete all the same.
  const call = main.getByRole("link", { name: "Call Visitor 03, +91 98765 43202" });
  await expect(call).toHaveAttribute("href", "tel:+919876543202");
  await expect(main.getByRole("link", { name: "WhatsApp Visitor 03, +91 98765 43202" })).toHaveAttribute(
    "href",
    /wa\.me\/919876543202\?text=Hello%20Visitor%2003/,
  );

  const row = main.getByRole("listitem").filter({ hasText: "Visitor 03" });
  for (const width of [320, 390, 768, 1024, 1280, 1536]) {
    await page.setViewportSize({ width, height: 800 });
    const date = (await row.getByText(/, \d+:\d\d [AP]M/).boundingBox())!;
    const badge = (await row.getByText("Closed", { exact: true }).boundingBox())!;
    const button = (await call.boundingBox())!;
    expect(Math.abs(date.y + date.height / 2 - badge.y - badge.height / 2), `${width}`).toBeLessThan(3);
    const isBeside = badge.x + badge.width < button.x;
    expect(isBeside || badge.y >= button.y + button.height, `${width}`).toBe(true);
    expect(date.height, `${width}`).toBeLessThan(30);
    expect(Math.min(button.width, button.height), `${width}`).toBeGreaterThanOrEqual(44);
  }
  // Below the buttons the row still opens the enquiry.
  await row.getByRole("link", { name: "Visitor 03", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Visitor 03" })).toBeVisible();

  // The person who is waiting is on the first screen of the dashboard, also on a phone with a low window.
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(`${SITE}/sgtadmin`);
  const first = (await main.getByRole("link", { name: "Call Visitor 01, +91 98765 43200" }).boundingBox())!;
  const bar = (await page.getByRole("navigation", { name: "Admin" }).boundingBox())!;
  expect(first.y + first.height).toBeLessThan(bar.y);
});

test("projects, clients and questions are saved", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/projects/new`);
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page.getByText("Add a photo.")).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles("public/images/projects/pool-filter-valves.webp");
  await page.getByLabel("What does this photo show?").fill("Pool filter with red handles");
  await page.getByLabel("First line, in large letters").fill("Pool filter");
  await page.getByLabel("What you installed").fill("Two filter vessels");
  await page.getByRole("button", { name: "Add a new group" }).click();
  await expect(page.getByLabel("Name of the new group")).toBeFocused();
  await page.getByLabel("Name of the new group").fill("Pools");
  await page.getByLabel("Which part must stay in view?").selectOption("The top");
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page).toHaveURL(/\/sgtadmin\/projects\?/);

  await page.goto(`${SITE}/sgtadmin/clients/${ID}b2`);
  await page.getByLabel("Name of the client").fill("Renamed Client");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/faqs/${ID}b3`);
  await page.getByLabel("Page", { exact: true }).selectOption(PRODUCT);
  await page.getByLabel("Words of the link").fill("See this product");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  expect(await readWrites(request)).toMatchObject([
    {
      method: "POST",
      table: "projects",
      body: {
        headline: "Pool filter",
        group_name: "Pools",
        focus: "50% 0%",
        product_id: null,
        image: { alt: "Pool filter with red handles", width: 885, height: 590 },
      },
    },
    {
      method: "PATCH",
      table: "clients",
      body: { name: "Renamed Client", logo: { alt: "Renamed Client logo" } },
    },
    {
      method: "PATCH",
      table: "faqs",
      body: { link_href: "/products/database-only-product", link_label: "See this product" },
    },
  ]);
});

test("settings and search texts are checked and saved", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/settings`);
  // Every section starts closed.
  await expect(page.locator("form details")).toHaveCount(2);
  await expect(page.locator("form details[open]")).toHaveCount(0);
  await openSections(page);
  await expect(page.getByLabel("Main phone number")).toHaveValue("+91 98000 00001");
  await page.getByLabel("Main phone number").fill("123");
  await page.getByText("Business details", { exact: true }).click();
  await expect(page.getByLabel("Main phone number")).toBeHidden();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Enter a valid phone number")).toBeVisible();
  await page.getByLabel("Main phone number").fill("98000 00009");
  const box = (number: number) => page.getByLabel(`Email address ${number}`, { exact: true });
  const addEmail = page.getByRole("button", { name: "Add email" });
  await expect(box(1)).toHaveValue("inbox@example.com");
  await expect(box(2)).toHaveValue("second@example.com");
  // Three at most: then the button makes way for a sentence.
  await addEmail.click();
  await expect(box(3)).toBeFocused();
  await expect(addEmail).toBeHidden();
  await expect(page.getByText("You can add up to 3 email addresses.")).toBeVisible();
  await box(2).fill("not an address");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByRole("button", { name: "Remove email address 1" }).click();
  await expect(box(1)).toHaveValue("not an address");
  await box(1).fill("Owner@example.com");
  await box(2).fill("sales@example.com");
  await addEmail.click();
  await page.getByRole("switch", { name: "Open on Tuesday" }).click();
  await page.getByLabel("Tuesday, closing time").fill("13:00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/seo`);
  await page.getByRole("button", { name: "Edit About" }).click();
  await expect(page.getByLabel("Title in Google")).toHaveValue("Database about title");
  await page.getByLabel("Title in Google").fill("New about title");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("About is saved.")).toBeVisible();

  expect(await readWrites(request)).toMatchObject([
    {
      table: "site_settings",
      body: {
        phone: "+919800000009",
        inquiry_emails: ["owner@example.com", "sales@example.com"],
        hours: {
          Monday: { opens: "10:00", closes: "17:00" },
          Tuesday: { opens: "10:00", closes: "13:00" },
          Sunday: null,
        },
      },
    },
    { table: "page_seo", body: { path: "/about", title: "New about title" } },
  ]);
});

test("SEO Settings: words of a product, and the codes of Google and Bing", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/seo`);
  const parts = page.getByRole("group", { name: "What to change" });
  await parts.getByRole("button", { name: "Services" }).click();
  await expect(page.getByText("There are no services yet.")).toBeVisible();
  await parts.getByRole("button", { name: "Products" }).click();
  await page.getByRole("button", { name: /^Edit / }).click();
  await expect(parts.getByRole("button", { name: "Pages" })).toBeDisabled();
  await page.getByLabel("Title in Google").fill("x".repeat(71));
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Too long. Use 70 letters or fewer.")).toBeVisible();
  await page.getByLabel("Title in Google").fill("RO plant in Gandhinagar");
  await page.getByLabel("Text in Google").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/ is saved\.$/)).toBeVisible();

  await parts.getByRole("button", { name: "Website" }).click();
  await expect(page.getByText("No code yet")).toHaveCount(2);
  await page.getByRole("button", { name: "Edit Website" }).click();
  await page.getByLabel("Google code").fill("not a code");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/This is not a Google code/)).toBeVisible();
  const code = "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG";
  await page.getByLabel("Google code").fill(`<meta name="google-site-verification" content="${code}" />`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Website is saved.")).toBeVisible();

  expect(await readWrites(request)).toMatchObject([
    { table: "products", body: { seo_title: "RO plant in Gandhinagar", seo_description: null } },
    { table: "site_settings", body: { share_image: null, google_code: code, bing_code: null } },
  ]);
});

test("menus are hidden and shown under Website Settings", async ({ page, request }) => {
  await signIn(page);
  await forgetWrites(request);
  await page.goto(`${SITE}/sgtadmin/settings`);
  await openSections(page);
  const menu = page.getByRole("navigation", { name: "Admin" });
  const save = async () => {
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();
  };
  await expect(menu.getByRole("link")).toHaveCount(10);
  await expect(page.getByRole("switch", { name: /in the menu$/ })).toHaveCount(9);
  await page.getByRole("switch", { name: "Show FAQs in the menu" }).click();
  await page.getByRole("switch", { name: "Show Enquiries in the menu" }).click();
  await save();
  await expect(menu.getByRole("link")).toHaveCount(8);
  await expect(menu.getByRole("link", { name: /FAQs|Enquiries/ })).toHaveCount(0);

  // The page itself still works, and the bar of a phone follows the setting too.
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(`${SITE}/sgtadmin/faqs`);
  await expect(page.getByRole("heading", { level: 1, name: "FAQs" })).toBeVisible();
  await expect(menu.getByRole("link")).toHaveText(["Dashboard", "Products"]);
  await page.setViewportSize({ width: 1280, height: 780 });

  await page.goto(`${SITE}/sgtadmin/settings`);
  await openSections(page);
  await expect(page.getByRole("switch", { name: "Show FAQs in the menu" })).not.toBeChecked();
  await page.getByRole("switch", { name: "Show FAQs in the menu" }).click();
  await page.getByRole("switch", { name: "Show Enquiries in the menu" }).click();
  await save();
  await expect(menu.getByRole("link")).toHaveCount(10);
  expect(await readWrites(request)).toMatchObject([
    { table: "site_settings", body: { hidden_menus: ["/admin/enquiries", "/admin/faqs"] } },
    { table: "site_settings", body: { hidden_menus: [] } },
  ]);
});

test("the password changes only with the current one", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/profile`);
  await forgetWrites(request);
  const fill = async (current: string, next: string, repeat = next) => {
    await page.getByLabel("Current password").fill(current);
    await page.getByLabel("New password", { exact: true }).fill(next);
    await page.getByLabel("New password again").fill(repeat);
    await page.getByRole("button", { name: "Change password" }).click();
  };
  await fill("stub-only", "long enough words", "something else");
  await expect(page.getByText("This is not the same as the new password.")).toBeVisible();
  await fill("not the password", "long enough words");
  await expect(page.getByText("The current password is not correct.")).toBeVisible();
  expect(await readWrites(request)).toEqual([]);
  await fill("stub-only", "long enough words");
  await expect(page.getByText("Your password is changed.")).toBeVisible();
  expect(await readWrites(request)).toMatchObject([
    { table: "login", body: { password: "long enough words" } },
  ]);
});

test("products get a category on the Categories page, with Undo", async ({ page, request }) => {
  const group = { id: "00000000-0000-4000-8000-0000000000cc", name: "Test Group", slug: "test-group" };
  await request.post(CONTROL, { data: { categories: [{ ...group, description: "", sort_order: 10 }] } });
  try {
    await signIn(page);
    await page.goto(`${SITE}/sgtadmin/categories`);
    await forgetWrites(request);
    await page.getByLabel(`Category for ${PRODUCT}`).selectOption(group.name);
    await expect(page.getByText(`${PRODUCT} is now in ${group.name}.`)).toBeVisible();
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page.getByText("Changed back.")).toBeVisible();

    await page.getByRole("button", { name: `Choose products for ${group.name}` }).click();
    await page.getByRole("checkbox", { name: new RegExp(PRODUCT) }).check();
    await page.getByRole("button", { name: "Save products" }).click();
    await expect(page.getByText(`${group.name} now has 1 product.`)).toBeVisible();
    expect((await readWrites(request)).map((write) => write.body)).toEqual([
      { category_id: group.id },
      { category_id: null },
      { category_id: group.id },
    ]);
  } finally {
    await request.post(CONTROL, { data: { categories: [] } });
  }
});

test("editing shows a preview, warns about unsaved changes and saves", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  await forgetWrites(request);
  const preview = page.getByRole("region", { name: "How visitors see it" });
  await page.getByLabel("Name of the product").fill("Renamed Product");
  await expect(preview).toContainText("Renamed Product");

  const question = page.getByRole("alertdialog", { name: "Leave without saving?" });
  await page.getByRole("link", { name: "All products" }).click();
  await question.getByRole("button", { name: "Stay on this page" }).click();
  await expect(question).toBeHidden();
  await expect(page).toHaveURL(`${SITE}/sgtadmin/products/database-only-product`);

  await page.getByLabel("Subtitle").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Not saved yet. Please check: Subtitle.")).toBeVisible();
  await page.getByLabel("Subtitle").fill("A new description.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved. Visitors see the new version now.")).toBeVisible();
  const writes = await readWrites(request);
  expect(writes).toMatchObject([
    { method: "PATCH", table: "products", body: { name: "Renamed Product", slug: "database-only-product" } },
  ]);
  // The words in Google belong to SEO Settings: not in this form, and not touched by saving it.
  await expect(page.getByText("Title in Google")).toHaveCount(0);
  expect(JSON.stringify(writes)).not.toContain("seo_");
});

test("a product is deleted only after a second question", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  await forgetWrites(request);
  await page.getByRole("button", { name: "Delete product" }).click();
  await page.getByRole("button", { name: "Keep it" }).click();
  expect(await readWrites(request)).toEqual([]);
  await page.getByRole("button", { name: "Delete product" }).click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(page).toHaveURL(`${SITE}/sgtadmin/products?deleted=1`);
  await expect(page.getByText("The product was deleted.")).toBeVisible();
  expect(await readWrites(request)).toMatchObject([{ method: "DELETE", table: "products" }]);
});

const ai = (request: APIRequestContext, answer: unknown, status = 200, reason = "") =>
  request.post(CONTROL, {
    data: {
      ai: { status, reason, answer: typeof answer === "string" ? answer : JSON.stringify(answer) },
      aiRequests: [],
    },
  });
const readAiRequests = async (request: APIRequestContext) =>
  (await (await request.get(CONTROL)).json()).aiRequests as {
    key: string;
    body: { input: string; model: string; store: boolean };
  }[];

test("Write with AI fills the texts, names what it added, and saves nothing", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}${EDIT}`);
  await forgetWrites(request);
  await ai(request, {
    shortDescription: "RO plant for hotels, 500 LPH.",
    description: "Purifies 500 LPH (litres per hour).\n\n\nIt has a 2-year warranty.",
  });
  const short = page.getByLabel("Subtitle");
  const full = page.getByLabel("Product Overview (optional)");

  await page.getByRole("button", { name: "Write with AI" }).click();
  const words = page.getByLabel("Tell us about the product in a few words");
  await expect(words).toBeFocused();
  const problems = async () => (await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id);
  expect(await problems()).toEqual([]);
  await words.fill("call Ramesh 98765 43210");
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByText("Take out the phone number or email address first.")).toBeVisible();
  expect(await readAiRequests(request)).toEqual([]);

  await words.fill("હોટલ માટે RO plant, ૫૦૦ LPH");
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByRole("status").filter({ hasText: "check that it is true" })).toContainText(
    "2-year, warranty",
  );
  expect(await problems()).toEqual([]);
  await expect(words).toBeHidden();
  await expect(short).toHaveValue("RO plant for hotels, 500 LPH.");
  await expect(full).toHaveValue("Purifies 500 LPH (litres per hour).\n\nIt has a 2-year warranty.");

  const [sent] = await readAiRequests(request);
  expect(sent.key).toBe("ai-stub");
  expect(sent.body).toMatchObject({ model: "gemini-3.5-flash-lite", store: false });
  expect(sent.body.input).toContain("હોટલ માટે RO plant");
  expect(sent.body.input).toContain("Name: Database Only Product");
  expect(JSON.stringify(sent.body)).not.toContain("Visitor");

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Read it, then save.")).toBeHidden();
  await expect(short).toHaveValue("Exists only in the test database.");
  await expect(full).toHaveValue("");
  expect(await readWrites(request)).toEqual([]);
});

test("Write with AI answers a question, and the message goes when it is saved", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/faqs/new`);
  await ai(request, { shortAnswer: "Yes, we do.", details: "We test the water at your place." });
  await page.getByLabel("Question", { exact: true }).fill("Do you test water?");
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByText("Write a few words first.")).toBeVisible();
  expect(await readAiRequests(request)).toEqual([]);

  await page.getByLabel("Your answer in a few words").fill("yes, at your place");
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByLabel("Answer", { exact: true })).toHaveValue(
    "Yes, we do.\n\nWe test the water at your place.",
  );
  const message = page.getByText("Read it, then save.");
  await expect(message).toBeVisible();
  await forgetWrites(request);
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(message).toBeHidden();
  await expect(page).toHaveURL(/sgtadmin\/faqs\?added=/);
  expect(await readWrites(request)).toMatchObject([
    { method: "POST", table: "faqs", body: { answer: "Yes, we do.\n\nWe test the water at your place." } },
  ]);
});

test("Write with AI fills every box of a model it has something for", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/models/new`);
  await ai(request, {
    name: "100 LPH RO with cooler",
    shortDescription: "RO system for a school, 100 LPH.",
    capacity: "100 LPH",
    price: "",
    features: ["With water cooler", "For schools"],
    specifications: [{ label: "Output", value: "100 LPH" }],
  });
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByLabel("Tell us about the model in a few words").fill("100 LPH for a school");
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByLabel("Subtitle (optional)")).toHaveValue("RO system for a school, 100 LPH.");
  await expect(page.getByLabel("Name of the model")).toHaveValue("100 LPH RO with cooler");
  await expect(page.getByLabel("Capacity (optional)")).toHaveValue("100 LPH");
  await expect(page.getByLabel("Price (optional)")).toHaveValue("");
  await expect(page.getByLabel("Key Features", { exact: true })).toHaveValue(
    "With water cooler\nFor schools",
  );
  await expect(page.getByLabel("Value of detail 1")).toHaveValue("100 LPH");
  const preview = page.getByRole("region", { name: "How visitors see it" });
  for (const words of ["100 LPH RO with cooler", "RO system for a school", "With water cooler", "Output"])
    await expect(preview).toContainText(words);
  await expect(page.getByText("Read it, then save.")).toBeVisible();
});

test("when the AI cannot help, the text stays and the message says why", async ({ page, request }) => {
  await signIn(page);
  // The smallest phone: the save bar must not hide the message.
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(`${SITE}${EDIT}`);
  await page.getByRole("button", { name: "Write with AI" }).click();
  const bar = page.locator("[data-save-bar]");
  const cases: [string, () => Promise<unknown>][] = [
    ["The free AI limit is reached for now.", () => ai(request, "", 429, "RATE_LIMIT_EXCEEDED")],
    ["Google does not accept the AI key", () => ai(request, "", 400, "API_KEY_INVALID")],
    ["The free AI is busy right now.", () => ai(request, "", 0)],
    ["The free AI is busy right now.", () => ai(request, "not what was asked")],
    [
      "The AI gave no usable text.",
      () => ai(request, { shortDescription: "x".repeat(201), description: "y" }),
    ],
  ];
  for (const [message, prepare] of cases) {
    await prepare();
    await page.getByRole("button", { name: "Write text" }).click();
    const alert = page.getByRole("alert").filter({ hasText: message });
    await expect(alert).toBeVisible();
    const [box, barBox] = [await alert.boundingBox(), await bar.boundingBox()];
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(barBox!.y);
    await expect(page.getByLabel("Subtitle")).toHaveValue("Exists only in the test database.");
  }
});

test("a busy AI is asked again with the second free model", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/faqs/new`);
  await request.post(CONTROL, {
    data: {
      aiRequests: [],
      ai: {
        status: 200,
        answer: JSON.stringify({ shortAnswer: "Yes, we do.", details: "" }),
        busyModel: "gemini-3.5-flash-lite",
      },
    },
  });
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByLabel("Your answer in a few words").fill("yes we do");
  await page.getByRole("button", { name: "Write text" }).click();
  await expect(page.getByRole("textbox", { name: "Answer", exact: true })).toHaveValue("Yes, we do.");
  const models = (await readAiRequests(request)).map(({ body }) => body.model);
  expect(models).toEqual(["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
});

test("only an admin can use the AI", async ({ page, request, playwright }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products/new`);
  await ai(request, { shortDescription: "A pump.", description: "A pump for homes." });
  await page.getByRole("button", { name: "Write with AI" }).click();
  await page.getByLabel("Tell us about the product in a few words").fill("a pump");
  const [call] = await Promise.all([
    page.waitForRequest((sent) => sent.method() === "POST" && Boolean(sent.headers()["next-action"])),
    page.getByRole("button", { name: "Write text" }).click(),
  ]);
  await expect(page.getByLabel("Subtitle")).toHaveValue("A pump.");
  expect(await readAiRequests(request)).toHaveLength(1);

  // The same call from someone who is not signed in.
  const stranger = await playwright.request.newContext();
  const headers = await call.allHeaders();
  const names = Object.keys(headers).filter(
    (name) => !name.startsWith(":") && !["cookie", "content-length"].includes(name),
  );
  const answer = await stranger.post(call.url(), {
    headers: Object.fromEntries(names.map((name) => [name, headers[name]])),
    data: call.postDataBuffer() ?? "",
    maxRedirects: 0,
  });
  expect(await answer.text()).not.toContain("A pump");
  expect(await readAiRequests(request)).toHaveLength(1);
  await stranger.dispose();
});

test("a model goes from the admin panel to an enquiry", async ({ page, request }) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/models/new`);
  await forgetWrites(request);
  await page.getByLabel("Product", { exact: true }).selectOption({ label: PRODUCT });
  await page.getByLabel("Name of the model").fill("250 LPH Model");
  await page.getByLabel("Capacity (optional)").fill("250 LPH");
  await page.getByRole("switch", { name: "Show on the website" }).click();
  await page.getByRole("button", { name: "Add model" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Product Range" })).toBeVisible();
  expect(await readWrites(request)).toMatchObject([
    {
      method: "POST",
      table: "product_models",
      body: {
        product_id: `${ID}aa`,
        name: "250 LPH Model",
        capacity: "250 LPH",
        price: null,
        is_published: true,
      },
    },
  ]);

  // What visitors see: the card, the window with everything, and the form with its product chosen and the model named.
  const name = "Database Only Model 100 LPH";
  await page.goto(`${SITE}/products/database-only-product`);
  const models = page.getByRole("region", { name: "Product Range" });
  await expect(models.getByRole("heading", { level: 3, name })).toBeVisible();
  await models.getByRole("button", { name: `View details of ${name}` }).click();
  const window = page.getByRole("dialog", { name });
  await expect(window.getByRole("heading", { name: "Technical Specifications" })).toBeVisible();
  await expect(window.getByRole("heading", { name: "Key Features" })).toBeVisible();
  await expect(window.getByRole("link", { name: /WhatsApp us/ })).toHaveAttribute(
    "href",
    /Database%20Only%20Model%20100%20LPH/,
  );
  // The window fades in. Colours can only be measured once it is there completely.
  await window.evaluate((node) => Promise.all(node.getAnimations().map(({ finished }) => finished)));
  expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await findProblems(page), "the model window at 320px").toEqual([]);
  await window.getByRole("link", { name: `Enquire now about ${name}` }).click();
  await expect(page.locator("#quote-item")).toHaveValue(PRODUCT);

  await forgetWrites(request);
  await page.getByLabel("Where do you need it?").fill("Sargasan");
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Phone number").fill("98765 43210");
  await page.waitForTimeout(3500);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect
    .poll(async () => (await readWrites(request)).filter((write) => write.table === "enquiries"))
    .toMatchObject([
      { method: "POST", body: { kind: "quote", item: PRODUCT, message: `I am asking about ${name}.` } },
    ]);
});
