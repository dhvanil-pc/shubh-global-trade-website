import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const CONNECTED = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
/** The spam check ignores forms sent sooner than a person could type. */
const TYPING_TIME = 2700;

const setStub = (request: APIRequestContext, data: object) => request.post(CONTROL, { data });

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

test("contact and quote forms send through the email service", async ({ page, request }) => {
  await setStub(request, { emailFails: false, emails: [] });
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

  const { emails } = await (await request.get(CONTROL)).json();
  expect(emails).toHaveLength(2);
  expect(emails[0]).toMatchObject({ to: ["inbox@example.com"], reply_to: "person@example.com" });
  expect(emails[1].subject).toBe("Enquiry: Database Only Product");
  expect(emails[1].text).toContain("Capacity: 250 LPH");
  expect(emails[1].html).toContain("Test &lt;b&gt;Person&lt;/b&gt;");
});

test("a refused email or an automated form is never reported as sent", async ({ page, request }) => {
  await setStub(request, { emailFails: true, emails: [] });
  await page.goto(`${CONNECTED}/request-a-quote?item=database-only-product`);
  await fillQuote(page);
  await page.waitForTimeout(TYPING_TIME);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("could not confirm");

  await setStub(request, { emailFails: false });
  await page.locator('input[name="website"]').fill("https://spam.example", { force: true });
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("could not confirm");
  expect((await (await request.get(CONTROL)).json()).emails).toHaveLength(0);
});

test("the database wins over the saved copy", async ({ page, request }) => {
  await page.goto(`${CONNECTED}/products`);
  await expect(page.getByRole("link", { name: "Database Only Product", exact: true }).first()).toBeVisible();
  await expect(page.getByText("Commercial RO Systems")).toHaveCount(0);
  expect((await request.get(`${CONNECTED}/products/commercial-ro`)).status()).toBe(404);
  await page.goto(`${CONNECTED}/services`);
  await expect(page.getByText(/No services are listed/)).toBeVisible();
});

test("admin is locked without setup and without a login", async ({ page }) => {
  for (const path of [
    "/admin",
    "/admin/products",
    "/admin/products/new",
    "/admin/services",
    "/admin/categories",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "The admin panel is not set up yet" })).toBeVisible();
    await page.goto(`${CONNECTED}${path}`);
    await expect(page.getByRole("heading", { name: "Admin login" })).toBeVisible();
  }
  await page.getByLabel("Email address").fill("someone@example.com");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("The email address or password is not correct.")).toBeVisible();
});
