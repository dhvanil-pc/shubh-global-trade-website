import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Everything the owner can add, change, hide, order and delete, checked on the pages visitors see. Here the
 * stand-in database keeps the changes, unlike in the other tests.
 */
const SITE = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
const PHOTO = "public/images/projects/pool-filter-valves.webp";
const saved = (page: Page) => page.getByText("Saved. Visitors see the new version now.");

test.describe.configure({ timeout: 120_000 });

test.beforeEach(async ({ page, request }) => {
  await request.post(CONTROL, { data: { rows: "first", categories: [], keepsChanges: true } });
  await page.goto(`${SITE}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
});

test.afterEach(async ({ page, request }) => {
  await request.post(CONTROL, { data: { rows: "first", categories: [], keepsChanges: false } });
  // The website keeps what it has read until something is saved, so one save brings the usual rows back.
  await page.goto(`${SITE}/sgtadmin/clients`);
  await page.getByRole("switch").first().click();
  await expect(page.getByText(/is now hidden/)).toBeVisible();
});

/** A visitor: another browser, without the login. */
async function asVisitor(page: Page): Promise<Page> {
  // An address of its own: other tests may have used up the messages one visitor may send.
  const context = await page
    .context()
    .browser()!
    .newContext({ extraHTTPHeaders: { "x-forwarded-for": "192.0.2.8" } });
  return context.newPage();
}

async function deleteHere(page: Page, noun: string) {
  await page.getByRole("button", { name: `Delete ${noun}` }).click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
}

test("a category, a product and a model, from the panel to the website and gone again", async ({ page }) => {
  const visitor = await asVisitor(page);
  const NAME = "Round Trip RO";

  await page.goto(`${SITE}/sgtadmin/categories`);
  await page.getByRole("button", { name: "Add category" }).click();
  await page.getByLabel("Name of the category").fill("Round Trip Group");
  await page.getByRole("button", { name: "Add category" }).last().click();
  await expect(page.getByText("Round Trip Group was added.")).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/products/new`);
  await page.getByLabel("Name of the product").fill(NAME);
  await page.getByLabel("Subtitle").fill("Made by the round trip test.");
  await page.getByText("Category and Capacity", { exact: true }).click();
  await page.getByLabel("Category", { exact: true }).selectOption("Round Trip Group");
  await page.getByText("Photos", { exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await page.getByLabel("What does this photo show?").fill("A pool filter for the test");
  // A photo that was removed by mistake comes back with everything that belongs to it.
  await page.getByRole("button", { name: "Remove photo 1" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByLabel("What does this photo show?")).toHaveValue("A pool filter for the test");
  await page.getByRole("switch", { name: "Show on the website" }).click();
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page.getByText(`${NAME} was added and is on the website.`)).toBeVisible();

  await visitor.goto(`${SITE}/products`);
  await expect(visitor.getByRole("heading", { name: "Round Trip Group" })).toBeVisible();
  await visitor.goto(`${SITE}/products/round-trip-ro`);
  const photo = visitor.getByRole("img", { name: "A pool filter for the test" }).first();
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  await page.goto(`${SITE}/sgtadmin/seo`);
  await page.getByRole("button", { name: /^Products \(/ }).click();
  await page.getByRole("button", { name: `Edit ${NAME}` }).click();
  await page.getByLabel("Title in Google").fill("Round trip words in Google");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(`${NAME} is saved.`)).toBeVisible();
  await visitor.reload();
  await expect(visitor).toHaveTitle("Round trip words in Google");

  await page.goto(`${SITE}/sgtadmin/products`);
  await page.getByRole("link", { name: `Edit ${NAME}` }).click();
  await page.getByLabel("Subtitle").fill("Changed by the round trip test.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(saved(page)).toBeVisible();
  await visitor.reload();
  await expect(visitor.getByText("Changed by the round trip test.").first()).toBeVisible();
  // Saving the product did not change its words in Google.
  await expect(visitor).toHaveTitle("Round trip words in Google");

  // A photo that is taken out of the product is taken out of the storage as well, after saving.
  const removedPhotos = async () => {
    const { writes } = await (await page.request.get(CONTROL)).json();
    const removed = writes.filter(({ table }: { table: string }) => table === "photos");
    return [...new Set(removed.flatMap(({ body }: { body: string[] }) => body))];
  };
  await page.request.post(CONTROL, { data: { writes: [] } });
  await page.getByText("Photos", { exact: true }).click();
  await page.getByRole("button", { name: "Remove photo 1" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(removedPhotos).toEqual([expect.stringMatching(/\.webp$/)]);
  await visitor.reload();
  await expect(visitor.getByRole("img", { name: "A pool filter for the test" })).toHaveCount(0);

  // The order on the homepage follows the order in the panel.
  await visitor.goto(SITE);
  const first = await visitor.locator("main").innerText();
  expect(first.indexOf("Database Only Product")).toBeLessThan(first.indexOf(NAME));
  await page.goto(`${SITE}/sgtadmin/products`);
  await page.getByRole("button", { name: "Change order" }).click();
  await page.getByRole("button", { name: `Move ${NAME} up` }).click();
  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByText("The new order is saved.")).toBeVisible();
  await visitor.goto(SITE);
  const words = await visitor.locator("main").innerText();
  expect(words.indexOf(NAME)).toBeLessThan(words.indexOf("Database Only Product"));

  // Hidden: gone from the list, and its own page is not found. Undo brings it back.
  await page.getByRole("switch", { name: `Show ${NAME} on the website` }).click();
  await expect(page.getByText(`${NAME} is now hidden.`)).toBeVisible();
  expect((await visitor.goto(`${SITE}/products/round-trip-ro`))?.status()).toBe(404);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText(`${NAME} is now on the website.`)).toBeVisible();
  expect((await visitor.goto(`${SITE}/products/round-trip-ro`))?.status()).toBe(200);

  await page.goto(`${SITE}/sgtadmin/models/new`);
  await page.getByLabel("Product", { exact: true }).selectOption(NAME);
  await page.getByLabel("Name of the model").fill("Round Trip 100 LPH");
  await page.getByRole("switch", { name: "Show on the website" }).click();
  await page.getByRole("button", { name: "Add model" }).click();
  await expect(page.getByText("Round Trip 100 LPH was added and is on the website.")).toBeVisible();
  await visitor.reload();
  await expect(visitor.getByRole("heading", { name: "Round Trip 100 LPH" })).toBeVisible();

  // A product with models stays, and the message says what to do.
  await page.goto(`${SITE}/sgtadmin/products/round-trip-ro`);
  await deleteHere(page, "product");
  await expect(page.getByText("This product still has models.")).toBeVisible();
  await page.goto(`${SITE}/sgtadmin/models`);
  await page.getByRole("link", { name: "Edit Round Trip 100 LPH" }).click();
  await deleteHere(page, "model");
  await expect(page.getByText("The model was deleted.")).toBeVisible();
  await page.goto(`${SITE}/sgtadmin/products/round-trip-ro`);
  await deleteHere(page, "product");
  await expect(page.getByText("The product was deleted.")).toBeVisible();
  expect((await visitor.goto(`${SITE}/products/round-trip-ro`))?.status()).toBe(404);

  await page.goto(`${SITE}/sgtadmin/categories`);
  await page.getByRole("button", { name: "Edit Round Trip Group" }).click();
  await deleteHere(page, "category");
  await expect(page.getByText("Round Trip Group was deleted.")).toBeVisible();
});

const KINDS: {
  noun: string;
  list: string;
  hasPhoto?: boolean;
  /** The boxes to fill in, by their labels. */
  fields: Record<string, string>;
  edit: string;
  path: string;
}[] = [
  {
    noun: "service",
    list: "services",
    fields: { "Name of the service": "Round Trip Service", Subtitle: "Made by the test." },
    edit: "Subtitle",
    path: "/services",
  },
  {
    noun: "project",
    list: "projects",
    hasPhoto: true,
    fields: {
      "What does this photo show?": "Filter for the test",
      "First line, in large letters": "888 LPH",
      "What you installed": "Round trip project",
    },
    edit: "What you installed",
    path: "/projects",
  },
  {
    noun: "client",
    list: "clients",
    hasPhoto: true,
    fields: { "Name of the client": "Round Trip Client" },
    edit: "Name of the client",
    path: "/about",
  },
  {
    noun: "question",
    list: "faqs",
    fields: { Question: "Is this a round trip?", Answer: "Yes." },
    edit: "Question",
    path: "/faqs",
  },
];

for (const { noun, list, hasPhoto, fields, edit, path } of KINDS)
  test(`a ${noun} is added, changed, hidden and deleted on the website too`, async ({ page }) => {
    const visitor = await asVisitor(page);
    const onSite = async (words: string, isThere: boolean) => {
      await visitor.goto(`${SITE}${path}`);
      const found = visitor.locator("main").getByText(words, { exact: false });
      if (isThere) await expect(found.first()).toBeAttached();
      else await expect(found).toHaveCount(0);
    };
    await page.goto(`${SITE}/sgtadmin/${list}/new`);
    await expect(page.getByRole("button", { name: `Add ${noun}` })).toBeEnabled();
    if (hasPhoto) await page.locator('input[type="file"]').setInputFiles(PHOTO);
    for (const [label, words] of Object.entries(fields))
      await page.getByLabel(label, { exact: true }).fill(words);
    await page.getByRole("switch", { name: "Show on the website" }).click();
    await page.getByRole("button", { name: `Add ${noun}` }).click();
    await expect(page.getByText("was added and is on the website.")).toBeVisible();
    const words = fields[edit];
    await onSite(words, true);

    await page
      .getByRole("link", { name: /^Edit / })
      .last()
      .click();
    await expect(page.getByLabel(edit, { exact: true })).toHaveValue(words);
    await page.getByLabel(edit, { exact: true }).fill("Changed on the way");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(saved(page)).toBeVisible();
    await onSite("Changed on the way", true);
    await onSite(words, false);

    await page.getByRole("switch", { name: "Show on the website" }).click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved. It is still hidden from visitors.")).toBeVisible();
    await onSite("Changed on the way", false);

    await deleteHere(page, noun);
    await expect(page.getByText(`The ${noun} was deleted.`)).toBeVisible();
    await expect(page.getByText("Changed on the way")).toHaveCount(0);
  });

test("settings, words in Google and an enquiry travel both ways", async ({ page }) => {
  const visitor = await asVisitor(page);
  await page.goto(`${SITE}/sgtadmin/settings`);
  await expect(page.locator("form fieldset").first()).toBeEnabled();
  await expect(page.getByText("Everything is saved")).toBeVisible();
  await page.getByText("Contact Details", { exact: true }).click();
  await page.getByLabel("Main phone number").fill("98000 00055");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("The whole website shows the new details now.")).toBeVisible();
  await visitor.goto(`${SITE}/contact`);
  await expect(visitor.locator('a[href="tel:+919800000055"]').first()).toBeAttached();

  await page.goto(`${SITE}/sgtadmin/seo`);
  await page.getByRole("button", { name: "Edit About" }).click();
  await page.getByLabel("Title in Google").fill("About the round trip");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("About is saved.")).toBeVisible();
  await visitor.goto(`${SITE}/about`);
  await expect(visitor).toHaveTitle("About the round trip");

  // The picture beside a shared link: one for a page, and one for every page without its own.
  const sharePicture = (path: string) => async () => {
    await visitor.goto(`${SITE}${path}`);
    return visitor.locator('meta[property="og:image"]').getAttribute("content");
  };
  await page.getByRole("button", { name: "Edit About" }).click();
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await page.getByLabel("What does this photo show?").fill("A pool filter for the test");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("button", { name: "Edit About" })).toBeEnabled();
  await expect.poll(sharePicture("/about")).toContain("/_next/image?url=");
  await expect.poll(sharePicture("/contact")).toContain("/images/brand/share.jpg");
  await page.getByRole("button", { name: "Website", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await page.getByLabel("What does this photo show?").fill("The picture of the website");
  const code = "round-trip_0123456789_round-trip_0123456789";
  await page.getByLabel("Google code").fill(`<meta name="google-site-verification" content="${code}" />`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved. New links use it now.")).toBeVisible();
  await expect.poll(sharePicture("/contact")).toContain("/_next/image?url=");
  await visitor.goto(SITE);
  await expect(visitor.locator('meta[name="google-site-verification"]')).toHaveAttribute("content", code);

  await visitor.goto(`${SITE}/contact`);
  await visitor.getByLabel("Name", { exact: true }).fill("Round Trip Person");
  await visitor.getByLabel("Phone number").fill("98765 43210");
  await visitor.locator("#contact-message").fill("Please call me.");
  await visitor.waitForTimeout(3500);
  await visitor.getByRole("button", { name: /^Send/ }).click();
  await expect(visitor.getByText("Your message was sent")).toBeVisible();
  // On the dashboard the person leaves the list when marked, and Undo brings them back.
  await page.goto(`${SITE}/sgtadmin`);
  const waiting = page.getByRole("link", { name: "Open the enquiry from Round Trip Person" });
  const figure = page.getByRole("link", { name: /^New Enquiries 2 / });
  await expect(figure).toBeVisible();
  await page.getByRole("button", { name: "Mark as Contacted: Round Trip Person" }).click();
  await expect(page.getByText("Round Trip Person is marked as contacted.")).toBeVisible();
  await expect(waiting).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^New Enquiries 1 / })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(waiting).toBeVisible();
  await expect(figure).toBeVisible();

  await page.goto(`${SITE}/sgtadmin/enquiries`);
  await page.getByRole("link", { name: "Round Trip Person", exact: true }).click();
  await page.getByRole("link", { name: "Open as a full page" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Round Trip Person" })).toBeVisible();
  await page.getByRole("button", { name: "Contacted" }).click();
  await expect(page.getByText('This enquiry is now marked "Contacted".')).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Admin" }).getByText("1 new")).toBeAttached();

  // Notes: two of them, the newest first, one changed and one deleted.
  const draft = page.getByRole("textbox", { name: "New note" });
  const notes = page.getByRole("list", { name: "Saved notes" }).getByRole("listitem");
  for (const words of ["Wants 500 LPH", "Call on Monday"]) {
    await draft.fill(words);
    await page.getByRole("button", { name: "Save Note" }).click();
    await expect(notes.first()).toContainText(words);
    await expect(draft).toHaveValue("");
  }
  await expect(notes).toHaveCount(2);
  await notes.first().getByRole("button", { name: "Edit note" }).click();
  await page.getByRole("textbox", { name: "Change note" }).fill("Call on Tuesday");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(notes.first()).toContainText(/Call on Tuesday.*\(edited\)/);
  await notes.last().getByRole("button", { name: "Delete note" }).click();
  await page.getByRole("button", { name: "Keep it" }).click();
  await expect(notes).toHaveCount(2);
  await notes.last().getByRole("button", { name: "Delete note" }).click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(notes).toHaveCount(1);

  // Follow-up: a time that has passed is refused, then it is set, moved, removed and put back.
  const date = page.getByLabel("Date", { exact: true });
  await date.fill("2020-01-01");
  await page.getByRole("button", { name: "Schedule Follow-up" }).click();
  await expect(page.getByText("This time has passed. Choose a later one.")).toBeVisible();
  await date.fill("2099-03-05");
  await page.getByLabel("Time", { exact: true }).fill("16:30");
  await page.getByLabel("Note", { exact: true }).fill("Ask about the site visit");
  // Two forms hold words now. Leaving asks once, not twice.
  await draft.fill("Not saved");
  await page.getByRole("link", { name: "Back to Enquiries" }).click();
  await expect(page.getByRole("alertdialog", { name: "Leave without saving?" })).toHaveCount(1);
  await page.getByRole("button", { name: "Stay on this page" }).click();
  await draft.fill("");
  await page.getByRole("button", { name: "Schedule Follow-up" }).click();
  const followUp = page.getByRole("region", { name: "Schedule Follow-up" });
  await expect(followUp.getByText("5 Mar 2099, 4:30 PM")).toBeVisible();
  await expect(followUp.getByText("Ask about the site visit")).toBeVisible();
  await expect(page.getByRole("button", { name: "Follow-up", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Reschedule" }).click();
  await date.fill("2099-03-06");
  await page.getByRole("button", { name: "Save Follow-up" }).click();
  await expect(followUp.getByText("6 Mar 2099, 4:30 PM")).toBeVisible();
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("The follow-up is removed.")).toBeVisible();
  await expect(date).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(followUp.getByText("6 Mar 2099, 4:30 PM")).toBeVisible();

  const history = page.getByRole("region", { name: "Activity History" }).getByRole("listitem");
  const lines = [
    "Enquiry received",
    "Status updated to Contacted",
    "Status updated to New",
    "Status updated to Contacted",
    "Note added",
    "Note added",
    "Note edited",
    "Note deleted",
    "Follow-up scheduled for 5 Mar 2099, 4:30 PM",
    "Follow-up rescheduled to 6 Mar 2099, 4:30 PM",
    "Follow-up removed",
    "Follow-up scheduled for 6 Mar 2099, 4:30 PM",
  ];
  await expect(history).toHaveText(lines.map((line) => new RegExp(`^${line}`)));
  expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);

  // It is all there after loading again, and in the list, where a time that has passed stands out.
  await page.reload();
  await expect(history).toHaveCount(lines.length);
  await expect(notes).toHaveCount(1);
  const address = page.url();
  await page.goto(`${SITE}/sgtadmin/enquiries?status=follow_up`);
  await expect(page.getByText("Follow-up: 6 Mar 2099, 4:30 PM")).toBeVisible();
  const { enquiries } = (await (await page.request.get(`${CONTROL}?rows=enquiries`)).json()).tables;
  const late = enquiries.map((row: { name: string }) =>
    row.name === "Round Trip Person" ? { ...row, follow_up_at: "2026-01-05T05:00:00Z" } : row,
  );
  await page.request.post(CONTROL, { data: { rows: { enquiries: late } } });
  await page.reload();
  await expect(page.getByText(/^Follow-up overdue: 5 Jan/)).toBeVisible();
  await page.goto(address);
  await expect(followUp.getByText(/Overdue: 5 Jan/)).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id }) => id)).toEqual([]);
  await page.getByRole("button", { name: "Closed", exact: true }).click();
  await expect(followUp.getByText(/Overdue/)).toHaveCount(0);
  await expect(history.last()).toContainText("Enquiry closed");
  await deleteHere(page, "enquiry");
  await expect(page.getByText("The enquiry was deleted.")).toBeVisible();
  await expect(page.getByText("Round Trip Person")).toHaveCount(0);
});

test("the back button and Sign out ask before typed words are lost", async ({ page }) => {
  await page.goto(`${SITE}/sgtadmin/faqs`);
  await page
    .getByRole("link", { name: /^Edit / })
    .first()
    .click();
  await page.getByRole("textbox", { name: "Answer" }).click();
  await page.keyboard.type("Extra words. ");
  const question = page.getByRole("alertdialog", { name: "Leave without saving?" });
  await page.getByRole("button", { name: "Sign out" }).click();
  await question.getByRole("button", { name: "Stay on this page" }).click();
  await expect(page.getByRole("textbox", { name: "Answer" })).toHaveValue(/Extra words/);
  await page.evaluate(() => history.back());
  await question.getByRole("button", { name: "Leave without saving" }).click();
  await expect(page).toHaveURL(`${SITE}/sgtadmin/faqs`);
});
