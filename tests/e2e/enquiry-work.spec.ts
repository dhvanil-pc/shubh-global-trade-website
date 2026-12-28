import { expect, test, type Page } from "@playwright/test";
import { readRows, readStub, setStub, signIn, SITE, type Write } from "../support/website";

/** Working through the enquiries on a slow line, with the back button and with a second press. */
const ENQUIRIES = `${SITE}/sgtadmin/enquiries`;
const USUAL = { rows: "first", categories: [], keepsChanges: false, writes: [] };

test.beforeEach(async ({ page }) => {
  await setStub(page.request, USUAL);
  await signIn(page);
});
test.afterEach(({ page }) => setStub(page.request, USUAL));

/** What the panel sends or asks for arrives, but the answer waits until the test lets it go. */
async function holdAnswers(page: Page, isMeant: (method: string, address: URL) => boolean) {
  let letGo = () => {};
  const isFree = new Promise<void>((done) => (letGo = done));
  await page.route("**/sgtadmin/**", async (route) => {
    const sent = route.request();
    if (!isMeant(sent.method(), new URL(sent.url()))) return route.fallback();
    const response = await route.fetch();
    await isFree;
    await route.fulfill({ response });
  });
  return letGo;
}

test("a new note is saved once, also while another note is open to be changed", async ({ page }) => {
  await setStub(page.request, { keepsChanges: true });
  await page.goto(ENQUIRIES);
  await page.getByRole("link", { name: "Visitor 01", exact: true }).click();
  const drawer = page.getByRole("dialog", { name: "Visitor 01" });
  const note = drawer.getByRole("textbox", { name: "New note" });
  await note.fill("The first note");
  await drawer.getByRole("button", { name: "Save Note" }).click();
  await expect(page.getByText("Your note is saved.")).toBeVisible();
  await drawer.getByRole("button", { name: "Edit note" }).click();

  await setStub(page.request, { writes: [] });
  const letGo = await holdAnswers(page, (method) => method === "POST");
  await note.fill("The second note");
  const save = drawer.getByRole("button", { name: /Save Note|Saving/ });
  await save.click();
  // While the first press is on its way the button does nothing.
  await expect(save).toBeDisabled();
  await save.click({ force: true });
  letGo();
  await expect(drawer.getByRole("list", { name: "Saved notes" })).toContainText("The second note");
  const { writes }: { writes: Write[] } = await readStub(page.request);
  expect(writes.map(({ body }) => body)).toMatchObject([{ text: "The second note" }]);
});

test("Undo stays when the only enquiry of the last page was changed", async ({ page }) => {
  const { enquiries } = await readRows(page.request);
  const waiting = enquiries.slice(0, 21).map((row) => ({ ...row, status: "new" }));
  await setStub(page.request, { rows: { enquiries: waiting }, keepsChanges: true });
  await page.goto(`${ENQUIRIES}?status=new&page=2`);
  await expect(page.getByText("21 to 21 of 21")).toBeVisible();
  const last = page.getByRole("combobox", { name: /^Status of Visitor/ });
  await last.selectOption("Contacted");
  // The page is empty now, so the list goes to its first page.
  await expect(page.getByLabel("Status of Visitor 01")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText(/is now marked "New"/)).toBeVisible();
  expect((await readRows(page.request)).enquiries.filter(({ status }) => status === "new")).toHaveLength(21);
});

test("an enquiry that was closed opens again with the forward button", async ({ page }) => {
  await page.goto(ENQUIRIES);
  const drawer = page.getByRole("dialog", { name: "Visitor 02" });
  for (const close of [() => page.goBack(), () => page.keyboard.press("Escape")]) {
    await page.getByRole("link", { name: "Visitor 02", exact: true }).click();
    await expect(drawer).toBeVisible();
    await expect(page).toHaveURL(/open=/);
    await close();
    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(ENQUIRIES);
    await page.goForward();
    await expect(drawer).toBeVisible();
    await page.goBack();
    await expect(drawer).toBeHidden();
  }
});

test("on a slow line the panel never says that there are no enquiries", async ({ page }) => {
  // The whole list is asked for ahead by the menu, so its answer waits from the start.
  const letGo = await holdAnswers(page, (method, { search }) => method === "GET" && !search.includes("q="));
  await page.goto(`${ENQUIRIES}?q=nobody`);
  await expect(page.getByText('No enquiry matches "nobody".')).toBeVisible();
  await page.getByRole("button", { name: "Show all enquiries" }).click();
  // The press is answered at once, the rows follow later.
  await expect(page.getByLabel("Search enquiries")).toHaveValue("");
  await expect(page.getByText(/^No enquiries yet/)).toHaveCount(0);
  letGo();
  await expect(page.getByText("1 to 20 of 23")).toBeVisible();
});
