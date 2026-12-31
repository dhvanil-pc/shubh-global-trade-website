import { expect, test, type Page } from "@playwright/test";
import {
  clientRow,
  emptyHands,
  faqRow,
  many,
  modelRow,
  openSections,
  PICTURE,
  productRow,
  postRow,
  projectRow,
  readStub,
  serviceRow,
  setStub,
  settingsRow,
  signIn,
  SITE,
  type Write,
} from "../support/website";

/** The parts of the panel where content could be lost or not found: long lists, long forms, photos, categories. */
type Rows = Record<string, Record<string, unknown>[]>;
const PHOTO = "public/images/projects/pool-filter-valves.webp";
const PHOTOS = ["pool-filter-valves", "softener-front-view", "utc-ro-system", "ro-100-lph"].map((name) => ({
  src: `/images/projects/${name}.webp`,
  alt: `Photo of ${name}`,
  fit: "cover",
}));
const CATEGORIES = ["Purifiers", "Softeners", "Pumps"].map((name, index) => ({
  id: `00000000-0000-4000-8000-99000000000${index + 1}`,
  slug: name.toLowerCase(),
  name,
  description: `About ${name.toLowerCase()}.`,
  sort_order: (index + 1) * 10,
}));

/** Opens a page of the panel with these rows in the database. */
async function openWith(page: Page, path: string, rows: Rows, rest: object = {}) {
  await setStub(page.request, { rows: "first" });
  await setStub(page.request, { rows, writes: [], ...rest });
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/${path}`);
}
const writesOf = async (page: Page): Promise<Write[]> => (await readStub(page.request)).writes;
const savedMessage = (page: Page) => page.getByText("Saved. Visitors see the new version now.");

test.afterEach(({ page }) => emptyHands(page));

/* ------------------------------------------------------------------ saving */

const FULL: {
  kind: string;
  path: string;
  label: string;
  column: string;
  table: string;
  row: Record<string, unknown>;
  /** What follows the name by itself. */
  follows?: object;
}[] = [
  {
    kind: "product",
    path: "products/test-product-1",
    label: "Name of the product",
    column: "name",
    table: "products",
    row: productRow(1, {
      category_id: CATEGORIES[1].id,
      service_id: serviceRow(1).id,
      description: "First.\n\nSecond.",
      images: [
        { ...PHOTOS[0], focus: "left" },
        { ...PHOTOS[1], fit: "contain" },
      ],
      capacity_label: "100 to 900 LPH",
      capacity_min_lph: 100,
      capacity_max_lph: 900,
      capacity_options: [{ size: "250 LPH", suits: "A small hotel" }],
      features: ["Auto shut-off", "Steel frame"],
      specifications: [{ label: "Operating pressure", value: "50 to 80 PSI" }],
      applications: ["Hotels", "A place of its own"],
      // This one has no boxes in the form any more, and still must not get lost.
      faqs: [{ question: "Is it loud?", answer: "No." }],
    }),
  },
  {
    kind: "model",
    path: `models/${modelRow(1).id}`,
    label: "Name of the model",
    column: "name",
    table: "product_models",
    row: modelRow(1, {
      short_description: "The small one.",
      capacity: "100 LPH",
      price: "₹45,000",
      images: [PHOTOS[0]],
      specifications: [{ label: "Tank", value: "50 litres" }],
      features: ["Easy filter change"],
    }),
  },
  {
    kind: "service",
    path: "services/test-service-1",
    label: "Name of the service",
    column: "name",
    table: "services",
    row: serviceRow(1, {
      description: "First.\n\nSecond.",
      images: [PHOTOS[1], PHOTOS[0]],
      includes: ["Site survey", "Installation"],
      suited_for: ["Homes", "Factories"],
    }),
  },
  {
    kind: "project",
    path: `projects/${projectRow(1).id}`,
    label: "What you installed",
    column: "title",
    table: "projects",
    row: projectRow(1, { product_id: productRow(1).id, focus: "50% 0%", show_on_home: false }),
  },
  {
    kind: "client",
    path: `clients/${clientRow(1).id}`,
    label: "Name of the client",
    column: "name",
    table: "clients",
    row: clientRow(1, { detail: "Gandhinagar" }),
    follows: { logo: { ...PICTURE, alt: "A new name logo" } },
  },
  {
    kind: "question",
    path: `faqs/${faqRow(1).id}`,
    label: "Question",
    column: "question",
    table: "faqs",
    row: faqRow(1, { answer: "Short.\n\nLong.", link_label: "See all products", link_href: "/products" }),
  },
  {
    kind: "blog post",
    path: `blog/${postRow(1).id}`,
    label: "Title",
    column: "name",
    table: "blog_posts",
    row: postRow(1, {
      body: "First.\n\n## Second\n\n- Third",
      author: "A Person",
      takeaways: ["One", "Two", "Three"],
      faqs: [{ question: "Q?", answer: "A." }],
      seo_title: "Words for Google",
      is_featured: true,
    }),
  },
];

for (const { kind, path, label, column, table, row, follows } of FULL)
  test(`changing the name of a ${kind} leaves everything else as it was`, async ({ page }) => {
    const rows = { products: [productRow(1)], services: [serviceRow(1)], [table]: [row] } as Rows;
    await openWith(page, path, rows, { categories: CATEGORIES });
    await expect(page.getByLabel(label, { exact: true })).toBeEditable();
    await page.getByLabel(label, { exact: true }).fill("A new name");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      kind === "blog post" ? page.getByText("Saved. Visitors can read it now.") : savedMessage(page),
    ).toBeVisible();
    const [write] = await writesOf(page);
    // The words in Google and the order have a form of their own, and the database keeps the dates itself.
    const NOT_SENT = ["id", "created_at", "updated_at", "sort_order", "seo_title", "seo_description"];
    // The form of a blog post holds its words in Google too.
    const notSent = table === "blog_posts" ? NOT_SENT.slice(0, 4) : NOT_SENT;
    const kept = Object.fromEntries(Object.entries(row).filter(([name]) => !notSent.includes(name)));
    expect(write).toMatchObject({ method: "PATCH", table });
    expect(write.search).toContain(`id=eq.${row.id}`);
    expect(write.body).toEqual({ ...kept, ...follows, [column]: "A new name" });
  });

test("changing one setting leaves all the others as they were", async ({ page }) => {
  const settings = settingsRow({
    phone_secondary: "+919800000003",
    hours: {
      Monday: { opens: "09:30", closes: "18:00" },
      Tuesday: { opens: "09:30", closes: "18:00" },
      Wednesday: null,
      Thursday: null,
      Friday: null,
      Saturday: { opens: "10:00", closes: "14:00" },
      Sunday: null,
    },
    areas_served: ["Testnagar", "Testabad", "Gujarat"],
    facebook_url: "https://www.facebook.com/test_page",
    instagram_url: "https://www.instagram.com/test_page/",
    map_embed_url: "https://www.google.com/maps/embed?pb=!1m18!2d72.5!3d23.5",
    inquiry_emails: ["inbox@example.com"],
  });
  await openWith(page, "settings", { site_settings: [settings] });
  await openSections(page);
  await page.getByLabel("City").fill("Newtown");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved. The whole website shows the new details now.")).toBeVisible();
  const [write] = await writesOf(page);
  expect(write.table).toBe("site_settings");
  expect(write.body).toEqual({ ...settings, address_city: "Newtown" });
});

/* ------------------------------------------------------------------ mistakes */

test("the product form explains each mistake, opens the part it is in, and saves nothing", async ({
  page,
}) => {
  await openWith(page, "products/test-product-1", { products: [productRow(1)] });
  await openSections(page);
  const save = page.getByRole("button", { name: "Save changes" });
  const box = (label: string) => page.getByLabel(label, { exact: true });
  await box("Name of the product").fill("");
  await box("Subtitle").fill("A".repeat(201));
  await box("Smallest, litres per hour").fill("500");
  await box("What does this photo show?").fill("");
  await page.getByRole("button", { name: "Add a detail" }).click();
  await box("Detail 1").fill("Tank");
  await box("Last part of the web address").fill("Not An Address");
  // Folded away again: a mistake in there must still be seen.
  await page.getByText("Category and Capacity", { exact: true }).click();
  await expect(box("Smallest, litres per hour")).toBeHidden();
  await save.click();
  await expect(box("Name of the product")).toBeFocused();
  await expect(box("Name of the product")).toHaveAccessibleDescription("Enter a name.");
  await expect(box("Subtitle")).toHaveAccessibleDescription(/Too long\. Use 200 letters or fewer\./);
  await expect(box("Largest, litres per hour")).toBeVisible();
  await expect(box("Largest, litres per hour")).toHaveAccessibleDescription(
    "Fill in both the smallest and the largest size, or leave both empty.",
  );
  await expect(box("What does this photo show?")).toHaveAccessibleDescription(
    "Describe the photo in a few words.",
  );
  await expect(box("Value of detail 1")).toHaveAccessibleDescription("Enter the value.");
  await expect(box("Last part of the web address")).toHaveAttribute("aria-invalid", "false");

  await box("Name of the product").fill("Test Product 1");
  await expect(box("Last part of the web address")).toHaveAccessibleDescription(/Use small letters, numbers/);
  await box("Largest, litres per hour").fill("100");
  await expect(box("Largest, litres per hour")).toHaveAccessibleDescription(
    "The largest size must be the same as the smallest, or more.",
  );
  expect(await writesOf(page)).toEqual([]);

  await box("Subtitle").fill("Short enough");
  await box("Largest, litres per hour").fill("900");
  await box("What does this photo show?").fill("A system");
  await box("Value of detail 1").fill("50 litres");
  await box("Last part of the web address").fill("test-product-1");
  await save.click();
  await expect(savedMessage(page)).toBeVisible();
  expect((await writesOf(page))[0].body).toMatchObject({
    capacity_min_lph: 500,
    capacity_max_lph: 900,
    specifications: [{ label: "Tank", value: "50 litres" }],
  });
});

/* ------------------------------------------------------------------ photos */

test("a photo that is too large, broken or one too many is refused with the reason", async ({ page }) => {
  await openWith(page, "products/test-product-1", { products: [productRow(1, { images: PHOTOS })] });
  await page.getByText("Photos", { exact: true }).click();
  const choose = page.getByLabel("Choose photos");
  const file = (name: string, size: number) => ({
    name,
    mimeType: "image/jpeg",
    buffer: Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(size)]),
  });
  await choose.setInputFiles(file("huge.jpg", 5 * 1024 * 1024));
  await expect(page.getByText("huge.jpg is larger than 5 MB. Choose a smaller photo.")).toBeVisible();
  await choose.setInputFiles(file("broken.jpg", 2000));
  await expect(page.getByText("broken.jpg could not be read. Try a JPEG or PNG photo.")).toBeVisible();
  await expect(page.getByText(/^huge\.jpg/)).toHaveCount(0);
  await expect(page.getByLabel("What does this photo show?")).toHaveCount(4);

  await choose.setInputFiles([PHOTO, ...PHOTOS.slice(1, 3).map(({ src }) => `public${src}`)]);
  await expect(page.getByText("Only 2 more fit. The rest were not added.")).toBeVisible();
  await expect(page.getByLabel("What does this photo show?")).toHaveCount(6);
  await expect(page.getByText(/You have 6 photos, which is the most/)).toBeVisible();
  await expect(choose).toHaveCount(0);
});

test("photos are put in another order, replaced and removed, and are saved like that", async ({ page }) => {
  const images = PHOTOS.slice(0, 3);
  await openWith(page, "products/test-product-1", { products: [productRow(1, { images })] });
  await page.getByText("Photos", { exact: true }).click();
  const words = page.getByLabel("What does this photo show?");
  const first = page.getByRole("listitem").filter({ has: words }).filter({ hasText: "Main photo" });
  await expect(first.getByLabel("What does this photo show?")).toHaveValue(images[0].alt);
  await page.getByRole("button", { name: "Make main" }).last().click();
  await expect(first.getByLabel("What does this photo show?")).toHaveValue(images[2].alt);
  await page.getByRole("button", { name: "Move photo 3 up" }).click();
  await page.getByRole("button", { name: "Remove photo 3" }).click();
  await page.getByLabel("Replace photo 2: choose a file").setInputFiles(PHOTO);
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(savedMessage(page)).toBeVisible();
  const saved = (await writesOf(page)).find(({ table }) => table === "products")!;
  expect(saved.body.images).toEqual([
    images[2],
    // A new file, with the words that already stood there.
    { ...images[1], src: expect.stringContaining("/storage/v1/object/public/catalog/uploads/") },
  ]);
});

/* ------------------------------------------------------------------ long lists */

test("a list of more than 20 comes on pages, and search and filter look through all of them", async ({
  page,
}) => {
  const products = many(45, (number) =>
    productRow(number, {
      category_id: number > 40 ? CATEGORIES[0].id : null,
      is_published: number !== 44,
    }),
  );
  await openWith(page, "products", { products }, { categories: CATEGORIES });
  const rows = page.getByRole("switch");
  const pages = page.getByRole("navigation", { name: "Pages" });
  await expect(pages).toContainText("1 to 20 of 45");
  await expect(rows).toHaveCount(20);
  await expect(pages.getByRole("button", { name: "Previous" })).toBeDisabled();
  await pages.getByRole("button", { name: "Next" }).click();
  await expect(pages).toContainText("21 to 40 of 45");
  await expect(page.getByRole("link", { name: "Test Product 21", exact: true })).toBeVisible();
  // The place in the list is still there after a reload and after coming back from an item.
  await page.reload();
  await expect(pages).toContainText("21 to 40 of 45");
  await page.getByRole("link", { name: "Test Product 25", exact: true }).click();
  await expect(page.getByLabel("Name of the product")).toHaveValue("Test Product 25");
  await page.getByRole("link", { name: "All products" }).click();
  await expect(pages).toContainText("21 to 40 of 45");
  await pages.getByRole("button", { name: "Next" }).click();
  await expect(pages).toContainText("41 to 45 of 45");
  await expect(rows).toHaveCount(5);
  await expect(pages.getByRole("button", { name: "Next" })).toBeDisabled();

  // From the last page: a search starts at the first page of what it finds. 4, 14, 24, 34 and 40 to 45.
  await page.getByLabel("Search products").fill("product 4");
  await expect(rows).toHaveCount(10);
  await expect(pages).toHaveCount(0);
  await page.getByRole("button", { name: /^Hidden/ }).click();
  await expect(rows).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Test Product 44", exact: true })).toBeVisible();
  await page.getByLabel("Search products").fill("nothing like this");
  await expect(page.getByText('No product matches "nothing like this".')).toBeVisible();
  await page.getByRole("button", { name: "Show all products" }).click();
  await expect(pages).toContainText("1 to 20 of 45");
  await page.getByLabel("Category").selectOption("Purifiers");
  await expect(rows).toHaveCount(5);
});

test("a list with nothing in it says how to start", async ({ page }) => {
  await openWith(page, "products", {
    products: [],
    product_models: [],
    projects: [],
    clients: [],
    faqs: [],
    blog_posts: [],
  });
  for (const [path, noun] of [
    ["products", "product"],
    ["services", "service"],
    ["projects", "work photo"],
    ["clients", "client"],
    ["blog", "blog post"],
    ["faqs", "question"],
  ]) {
    await page.goto(`${SITE}/sgtadmin/${path}`);
    await expect(page.getByText(`You have no ${noun}s yet.`)).toBeVisible();
    await expect(page.getByRole("link", { name: `Add the first ${noun}` })).toHaveAttribute(
      "href",
      `/sgtadmin/${path}/new`,
    );
  }
});

test("projects show as pictures or as rows, narrowed to a group, and open large", async ({ page }) => {
  const projects = many(26, (number) =>
    projectRow(number, {
      group_name: number > 20 ? "Softeners" : "Purifiers",
      image: { ...PICTURE, src: PHOTOS[number % 4].src },
    }),
  );
  await openWith(page, "projects", { projects });
  const cards = page.getByRole("switch");
  const pages = page.getByRole("navigation", { name: "Pages" });
  await expect(cards).toHaveCount(24);
  await expect(pages).toContainText("1 to 24 of 26");
  await page.getByLabel("Group").selectOption("Softeners");
  await expect(cards).toHaveCount(6);
  await page.getByRole("button", { name: "Preview the photo of 2100 LPH: Test Project 21" }).click();
  const large = page.getByRole("dialog", { name: "Photo preview" });
  await expect(large).toContainText("Test Project 21");
  await page.keyboard.press("ArrowRight");
  await expect(large).toContainText("Test Project 22");
  await large.getByRole("button", { name: "Previous photo" }).click();
  await large.getByRole("button", { name: "Previous photo" }).click();
  // Before the first one comes the last one of the group.
  await expect(large).toContainText("Test Project 26");
  await large.getByRole("button", { name: "Close preview" }).click();
  await expect(large).toBeHidden();

  await expect(page.getByRole("button", { name: /^Preview the photo/ })).toHaveCount(6);
  await page.getByRole("button", { name: "Show as a list" }).click();
  await expect(page.getByRole("button", { name: /^Preview the photo/ })).toHaveCount(0);
  await expect(cards).toHaveCount(6);
  // The choice is kept.
  await page.reload();
  await expect(cards).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Show as a list" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Group")).toHaveValue("Softeners");
});

/* ------------------------------------------------------------------ categories */

test("categories: a new name, a name that is taken, another order, and products moved in and out", async ({
  page,
}) => {
  const products = many(4, (number) => productRow(number, { category_id: CATEGORIES[0].id }));
  await openWith(page, "categories", { products }, { categories: CATEGORIES, keepsChanges: true });
  const card = (name: string) => page.getByRole("region", { name });
  await expect(card("Purifiers")).toContainText("4 products");
  await expect(card("Pumps")).toContainText("Empty");

  // A category with products cannot be deleted, and says what to do first.
  await page.getByRole("button", { name: "Edit Purifiers" }).click();
  await expect(card("Purifiers")).toContainText("First move its 4 products to another one.");
  await expect(card("Purifiers").getByRole("button", { name: /Delete/ })).toHaveCount(0);
  await page.getByLabel("Name of the category").fill("Water purifiers");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Water purifiers is saved.")).toBeVisible();

  await page.getByRole("button", { name: "Add category" }).click();
  await page.getByRole("button", { name: "Add category" }).last().click();
  await expect(page.getByLabel("Name of the category")).toHaveAccessibleDescription("Enter a name.");
  await page.getByLabel("Name of the category").fill("Pumps");
  await page.getByRole("button", { name: "Add category" }).last().click();
  await expect(
    page.getByText("There is already a category with this name. Choose another one."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  // A name was typed, so the panel asks first.
  await page.getByRole("button", { name: "Leave without saving" }).click();

  await page.getByRole("button", { name: "Manage products in Pumps" }).click();
  await card("Pumps")
    .getByRole("checkbox", { name: /Test Product 2/ })
    .check();
  await card("Pumps")
    .getByRole("checkbox", { name: /Test Product 3/ })
    .check();
  await page.getByRole("button", { name: "Save products" }).click();
  await expect(page.getByText("Pumps now has 2 products.")).toBeVisible();
  await expect(card("Pumps").getByRole("listitem")).toHaveCount(2);
  await expect(card("Water purifiers").getByRole("listitem")).toHaveCount(2);

  await page.getByRole("button", { name: "Change order" }).click();
  await page.getByRole("button", { name: /Pumps.* up|Move Pumps up/ }).click();
  await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([/Water purifiers/, /Pumps/, /Softeners/]);
  // Everything still stands there after a reload, so it was saved and not only shown.
  await page.reload();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([/Water purifiers/, /Pumps/, /Softeners/]);
  await expect(card("Pumps").getByRole("listitem")).toHaveCount(2);
});

/* ------------------------------------------------------------------ the web address */

for (const { kind, path, table, row, saved } of [
  { kind: "product", path: "products", table: "products", row: productRow(1) },
  { kind: "service", path: "services", table: "services", row: serviceRow(1) },
].map((item) => ({ ...item, saved: { ...item.row, slug: "a-new-address" } })))
  test(`the form of a ${kind} stays open when its web address changes`, async ({ page }) => {
    await openWith(page, `${path}/${row.id}`, { products: [], services: [], [table]: [row] } as Rows, {
      keepsChanges: true,
    });
    await openSections(page);
    await page.getByLabel("Last part of the web address").fill(saved.slug);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(savedMessage(page)).toBeVisible();
    await expect(page.getByLabel("Last part of the web address")).toHaveValue(saved.slug);
    await expect(page.getByRole("heading", { level: 1, name: "This item no longer exists" })).toHaveCount(0);
    expect((await page.request.get(`${SITE}/${path}/${saved.slug}`)).status()).toBe(200);
    // Words for the next save are still taken, and the page can be loaded again.
    await page.getByLabel(/^Name of the/).fill("Saved a second time");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect.poll(async () => (await writesOf(page)).length).toBe(2);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Saved a second time" })).toBeVisible();
  });
