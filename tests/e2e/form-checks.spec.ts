import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { newVisitor, readStub, setStub, SITE, takeTimeToType } from "../support/website";

/** What the two forms refuse, in which words, and what a visitor sees when sending goes wrong. */
const LONG = "Shorten this entry.";
const CONTACT = {
  Name: "Test Person",
  "Phone number": "98765 43210",
  "How can we help?": "Our softener needs new resin.",
};

async function fill(form: Page | Locator, values: Record<string, string>) {
  for (const [label, value] of Object.entries(values))
    await form.getByLabel(label, { exact: label === "Name" }).fill(value);
}

/** Every wrong value gets its own message beside its own box, and a right value takes the message away. */
async function checkRules(
  page: Page,
  rules: [label: string, wrong: [value: string, message: string][], right: string][],
) {
  for (const [label, wrong, right] of rules) {
    const box = page.getByLabel(label, { exact: label === "Name" });
    for (const [value, message] of wrong) {
      await box.fill(value);
      await expect(box, `${label}: ${value.slice(0, 30)}`).toHaveAccessibleDescription(message);
      await expect(box).toHaveAttribute("aria-invalid", "true");
    }
    await box.fill(right);
    await expect(box, label).toHaveAttribute("aria-invalid", "false");
    await expect(box, label).toHaveAccessibleDescription("");
  }
}

const NAME: [string, string][] = [
  ["", "Enter your name."],
  ["  A  ", "Enter your name."],
  ["A".repeat(101), LONG],
];
const PHONE_HELP = "Enter a valid phone number, for example 98765 43210.";
const PHONE: [string, string][] = [
  ["", "Enter your phone number."],
  ["98765 4321", PHONE_HELP],
  ["98765 432101", PHONE_HELP],
  ["call me at 98765 43210", PHONE_HELP],
];
const EMAIL: [string, string][] = [
  ["name", "Enter a valid email address, for example name@example.com."],
  ["name@example", "Enter a valid email address, for example name@example.com."],
];
const LONG_MESSAGE: [string, string] = ["A".repeat(2001), "Shorten your message and try again."];

test.beforeEach(({ request }) =>
  setStub(request, { emailFails: false, databaseFails: false, isFull: false, emails: [], writes: [] }),
);
test.afterEach(({ request }) => setStub(request, { emailFails: false, databaseFails: false, isFull: false }));

test("the contact form names every mistake beside its box, and forgets it when it is put right", async ({
  browser,
  request,
}) => {
  const page = await newVisitor(browser);
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  // The email address may stay empty, so only three boxes are marked.
  await expect(page.locator("form [aria-invalid=true]")).toHaveCount(3);
  await checkRules(page, [
    ["Name", NAME, "Asha Patel"],
    ["Phone number", PHONE, "079 2323 4567"],
    ["Email address", EMAIL, "name@example.com"],
    [
      "How can we help?",
      [
        ["", "Tell us what you need."],
        ["Help me", "Add a little more detail to your message."],
        LONG_MESSAGE,
      ],
      "Please repair our RO plant.",
    ],
  ]);
  await expect(page.locator("form [aria-invalid=true]")).toHaveCount(0);
  expect((await readStub(request)).writes).toEqual([]);
});

test("the quote form names every mistake beside its box, and forgets it when it is put right", async ({
  browser,
}) => {
  const page = await newVisitor(browser);
  await page.goto("/request-a-quote");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  const need = page.getByLabel("What do you need?");
  await expect(need).toHaveAccessibleDescription("Choose what you need.");
  await expect(page.locator("form [aria-invalid=true]")).toHaveCount(4);
  await need.selectOption("Something else, or not sure");
  await expect(need).toHaveAttribute("aria-invalid", "false");
  await checkRules(page, [
    ["Size or capacity", [["1".repeat(81), LONG]], ""],
    [
      "Where do you need it?",
      [
        ["", "Enter the city or area."],
        ["A".repeat(161), LONG],
      ],
      "Kalol",
    ],
    ["Name", NAME, "Asha Patel"],
    ["Phone number", PHONE, "+44 20 7946 0958"],
    ["Email address", EMAIL, ""],
    ["Anything else we should know?", [LONG_MESSAGE], ""],
  ]);
  await expect(page.locator("form [aria-invalid=true]")).toHaveCount(0);
});

test("a form can be filled in and sent with the keyboard alone", async ({ browser, request }) => {
  const page = await newVisitor(browser);
  await page.goto("/contact");
  await page.getByLabel("Name", { exact: true }).focus();
  for (const text of ["Test Person", "98765 43210", "person@example.com", "Our softener needs new resin."]) {
    await page.keyboard.type(text);
    await page.keyboard.press("Tab");
  }
  await expect(page.getByRole("link", { name: "privacy policy", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Send message" })).toBeFocused();
  await takeTimeToType(page);
  await page.keyboard.press("Enter");
  // The answer has the focus, so a screen reader says it.
  await expect(page.getByRole("status").filter({ hasText: "Your message was sent" })).toBeFocused();
  expect((await readStub(request)).writes).toMatchObject([
    { body: { name: "Test Person", phone: "98765 43210", email: "person@example.com" } },
  ]);
});

test("the server checks the form again and stores nothing that is wrong", async ({ browser, request }) => {
  const page = await newVisitor(browser);
  await page.goto("/contact");
  await fill(page, CONTACT);
  await takeTimeToType(page);
  // As if someone sent the form with a program of their own, past the checks in the browser.
  await page.route("**/contact", (route) =>
    route.request().method() === "POST"
      ? route.continue({ postData: route.request().postData()!.replace("98765 43210", "12345") })
      : route.fallback(),
  );
  await page.getByRole("button", { name: "Send message" }).click();
  const alert = page.locator("form").getByRole("alert");
  await expect(alert).toContainText("Your message was not sent");
  await expect(alert).toContainText("Check the marked fields and send the form again.");
  expect(await readStub(request)).toMatchObject({ writes: [], emails: [] });
});

test("the sixth message from one place has to wait, others can still write", async ({ browser, request }) => {
  const page = await newVisitor(browser);
  const send = async (visitor: Page) => {
    await visitor.goto("/contact");
    await fill(visitor, CONTACT);
    await takeTimeToType(visitor);
    await visitor.getByRole("button", { name: "Send message" }).click();
  };
  for (let message = 1; message <= 5; message++) {
    await send(page);
    await expect(page.getByText("Your message was sent"), `message ${message}`).toBeVisible();
  }
  await send(page);
  const alert = page.locator("form").getByRole("alert");
  await expect(alert).toContainText("Your message was not sent");
  await expect(alert).toContainText("Too many messages were sent from this connection.");
  await expect(alert).toBeFocused();
  // Nothing is lost, and there is another way to reach the business.
  await expect(page.getByLabel("How can we help?")).toHaveValue(CONTACT["How can we help?"]);
  await expect(alert.getByRole("link", { name: /Call/ })).toHaveAttribute("href", "tel:+919800000001");
  await expect(alert.getByRole("link", { name: /WhatsApp/ })).toBeVisible();
  expect((await readStub(request)).writes).toHaveLength(5);

  const other = await newVisitor(browser);
  await send(other);
  await expect(other.getByText("Your message was sent")).toBeVisible();
});

test("when the database takes no more messages this hour, the visitor is asked to call", async ({
  browser,
  request,
}) => {
  await setStub(request, { isFull: true });
  const page = await newVisitor(browser);
  await page.goto("/contact");
  await fill(page, CONTACT);
  await takeTimeToType(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("Too many messages were sent");
  // The limit protects the inbox too.
  expect((await readStub(request)).emails).toEqual([]);
});

test("without the internet the typed text stays, and sending again works", async ({ browser, request }) => {
  const page = await newVisitor(browser);
  await page.goto("/request-a-quote?item=database-only-product&capacity=250");
  await expect(page.getByLabel("Size or capacity")).toHaveValue("250 LPH");
  await fill(page, {
    "Where do you need it?": "Sargasan",
    Name: "Test Person",
    "Phone number": "9876543210",
  });
  await takeTimeToType(page);
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("We could not confirm your message");
  await expect(page.getByLabel("Where do you need it?")).toHaveValue("Sargasan");
  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Your message was sent")).toBeVisible();
  expect((await readStub(request)).writes).toHaveLength(1);
});

test("a message that is stored counts as sent, also while the email service is away", async ({
  browser,
  request,
}) => {
  await setStub(request, { emailFails: true });
  const page = await newVisitor(browser);
  await page.goto("/contact");
  await fill(page, CONTACT);
  await takeTimeToType(page);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your message was sent")).toBeVisible();
  expect((await readStub(request)).writes).toMatchObject([{ table: "enquiries", body: { kind: "contact" } }]);
});

test("pressing Send twice sends one message", async ({ browser, request }) => {
  const page = await newVisitor(browser);
  await page.goto("/contact");
  await fill(page, CONTACT);
  await takeTimeToType(page);
  let answer = () => {};
  const isPressed = new Promise<void>((done) => (answer = done));
  await page.route("**/contact", async (route) => {
    if (route.request().method() === "POST") await isPressed;
    await route.fallback();
  });
  await page.getByRole("button", { name: "Send message" }).dblclick();
  const button = page.getByRole("button", { name: "Sending..." });
  await expect(button).toBeVisible();
  await button.click({ force: true });
  await page.getByLabel("Name", { exact: true }).press("Enter");
  answer();
  await expect(page.getByText("Your message was sent")).toBeVisible();
  expect((await readStub(request)).writes).toHaveLength(1);
});

test("a link to something that is no longer sold opens an empty form", async ({ browser }) => {
  const page = await newVisitor(browser);
  await page.goto("/request-a-quote?item=sold-out&capacity=a-lot");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("What do you need?")).toHaveValue("");
  await expect(page.getByLabel("Size or capacity")).toHaveValue("");
  await expect(page.getByLabel("Anything else we should know?")).toHaveValue("");
});

test("when the form for the window cannot be loaded, the quote page opens with the same product", async ({
  page,
}) => {
  // The one file of the browser code that holds the fields of the quote form.
  const folder = ".next/static/chunks";
  const files = readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(
    (name) => name.endsWith(".js") && readFileSync(`${folder}/${name}`, "utf8").includes("quote-item"),
  );
  expect(files).toHaveLength(1);
  const refused: string[] = [];
  await page.route(`**/${files[0]}*`, (route) => {
    if (new URL(route.request().frame().url()).pathname !== "/products") return route.continue();
    refused.push(route.request().url());
    return route.abort();
  });
  await page.goto(`${SITE}/products`);
  await page
    .getByRole("main")
    .getByRole("link", { name: /^Enquire now/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/request-a-quote\?item=/);
  expect(refused.length).toBeGreaterThan(0);
  await expect(page.getByLabel("What do you need?")).toHaveValue("Database Only Product");
  await expect(page.getByRole("button", { name: "Send enquiry" })).toBeEnabled();
});
