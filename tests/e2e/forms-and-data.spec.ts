import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const CONNECTED = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
/** The spam check ignores forms sent sooner than a person could type. */
const TYPING_TIME = 2700;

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
  await page.goto(`${CONNECTED}/contact`);
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Phone number").fill("+91 98765 43210");
  await page.getByLabel("Email address").fill("person@example.com");
  await page.getByLabel("How can we help?").fill("Our softener needs new resin.");
  await page.waitForTimeout(TYPING_TIME);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your message was sent")).toBeVisible();

  await page.goto(`${CONNECTED}/request-a-quote?item=database-only-product`);
  await fillQuote(page);
  await page.waitForTimeout(TYPING_TIME);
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

test("one of the two ways is enough, but nothing is reported as sent when both fail", async ({
  page,
  request,
}) => {
  const alert = page.locator("form").getByRole("alert");
  const send = () => page.getByRole("button", { name: "Send enquiry" }).click();
  const openForm = async () => {
    await page.goto(`${CONNECTED}/request-a-quote?item=database-only-product`);
    await fillQuote(page);
    await page.waitForTimeout(TYPING_TIME);
  };
  try {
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
    "/admin",
    "/admin/products",
    "/admin/products/new",
    "/admin/services",
    "/admin/categories",
    "/admin/enquiries",
    "/admin/projects",
    "/admin/clients",
    "/admin/faqs",
    "/admin/settings",
    "/admin/seo",
    "/admin/profile",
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
