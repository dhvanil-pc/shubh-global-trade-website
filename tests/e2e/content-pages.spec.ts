import { expect, test } from "@playwright/test";
import {
  emptyHands,
  fillWebsite,
  modelRow,
  newVisitor,
  PICTURE,
  productRow,
  projectRow,
  serviceRow,
  SITE,
} from "../support/website";

/** What visitors find on the page of a product, a model, a service and a project when every box is filled in. */
const CATEGORY = { slug: "test-systems", description: "", sort_order: 1, name: "Test systems" };
const [OWN, OTHER] = [
  { ...CATEGORY, id: "00000000-0000-4000-8000-990000000001" },
  { ...CATEGORY, id: "00000000-0000-4000-8000-990000000002", slug: "other", name: "Other", sort_order: 2 },
];
const PHOTOS = [
  { ...PICTURE, alt: "The front of the system" },
  { src: "/images/projects/softener-front-view.webp", alt: "The back", width: 1280, height: 960 },
];

const PRODUCT = productRow(1, {
  category_id: OWN.id,
  service_id: serviceRow(1).id,
  description: "The first paragraph about it.\n\nThe second paragraph about it.",
  capacity_label: "100 to 900 LPH",
  capacity_min_lph: 100,
  capacity_max_lph: 900,
  capacity_options: [{ size: "250 LPH", suits: "A small hotel" }],
  features: ["Auto shut-off: stops when the tank is full", "Steel frame"],
  specifications: [
    { label: "Capacity", value: "100 to 900 LPH" },
    { label: "Operating pressure", value: "50 to 80 PSI" },
  ],
  applications: ["Hotels", "Schools"],
  images: PHOTOS,
});
const SERVICE = serviceRow(1, {
  description: "What the service is.\n\nHow the service works.",
  includes: ["Site survey", "Installation", "Yearly contract (AMC)"],
  suited_for: ["Homes", "Factories"],
});
const ROWS = {
  products: [
    PRODUCT,
    // Another kind of system first in the list, then three of the same kind.
    productRow(2, { category_id: OTHER.id }),
    ...[3, 4, 5].map((number) => productRow(number, { category_id: OWN.id })),
    productRow(6, { service_id: SERVICE.id }),
  ],
  product_models: [
    modelRow(1, {
      short_description: "The small one.",
      capacity: "100 LPH",
      price: "Rs 40,000",
      images: PHOTOS,
      specifications: [{ label: "Tank", value: "50 litres" }],
      features: ["Easy filter change"],
    }),
    modelRow(2, { product_id: productRow(2).id, name: "Model Of Another Product" }),
  ],
  services: [SERVICE, serviceRow(2)],
  projects: [
    projectRow(1, { product_id: PRODUCT.id }),
    projectRow(2, { image: PHOTOS[1] }),
    projectRow(3),
    projectRow(4, { show_on_home: false, title: "Not On The Homepage" }),
  ],
};

test.beforeEach(({ page }) => fillWebsite(page, ROWS, [OWN, OTHER]));
test.afterEach(({ page }) => emptyHands(page));

test("the page of a product shows everything the panel knows about it", async ({ browser }) => {
  const visitor = await newVisitor(browser);
  await visitor.goto("/products/test-product-1");
  const main = visitor.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Test Product 1");
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Product Overview",
    "Product Range",
    // These two fold on a phone, so their name stands there twice: as a button and as plain words.
    /Key Features$/,
    /Technical Specifications$/,
    "Choosing the size",
    "Installation and support",
    /^Why choose /,
    "Related products",
    "Ask us about Test Product 1",
  ]);
  const part = (name: string) => visitor.getByRole("region", { name });
  await expect(part("Product Overview").locator("p").first()).toHaveText("The first paragraph about it.");
  await expect(part("Product Overview").locator("p").nth(1)).toHaveText("The second paragraph about it.");
  await expect(part("Product Overview").getByRole("listitem")).toHaveText(["Hotels", "Schools"]);
  await expect(part("Key Features").getByRole("heading", { level: 3 })).toHaveText([
    "Auto shut-off",
    "Steel frame",
  ]);
  await expect(part("Key Features")).toContainText("stops when the tank is full");
  // The capacity stands at the top of the page and is not said twice.
  await expect(part("Technical Specifications").getByRole("term")).toHaveText([/^Operating pressure/]);
  await expect(part("Technical Specifications").getByRole("definition")).toHaveText(["50 to 80 PSI"]);
  await expect(main.getByText("100 to 900 LPH", { exact: true })).toHaveCount(1);
  await expect(part("Choosing the size")).toContainText("250 LPH");
  await expect(part("Choosing the size")).toContainText("A small hotel");
  // The matching service, and the project where this product was installed.
  const support = part("Installation and support");
  await expect(support.getByRole("link", { name: "Test Service 1" })).toHaveAttribute(
    "href",
    "/services/test-service-1",
  );
  await expect(support.getByRole("link", { name: "See completed projects" })).toHaveAttribute(
    "href",
    "/projects#test-group",
  );
  await expect(support.getByRole("listitem")).toHaveText(SERVICE.includes as string[]);
  // Three of the same kind of system, although another kind stands before them in the list.
  const related = visitor.getByRole("navigation", { name: "Related products" });
  await expect(related.getByRole("link")).toHaveCount(3);
  for (const number of [3, 4, 5]) await expect(related).toContainText(`Test Product ${number}`);
});

test("the parts of a product page fold on a phone, and open with the keyboard", async ({ browser }) => {
  const visitor = await newVisitor(browser, { width: 375, height: 700 });
  await visitor.goto("/products/test-product-1");
  const button = visitor.getByRole("button", { name: "Technical Specifications" });
  const value = visitor
    .getByRole("region", { name: "Technical Specifications" })
    .getByText("50 to 80 PSI", { exact: true });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(value).toBeHidden();
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(value).toBeVisible();
  await button.press("Enter");
  await expect(value).toBeHidden();
});

test("a model opens in a window with its photos, figures and a way to ask for it", async ({ browser }) => {
  const visitor = await newVisitor(browser);
  await visitor.goto("/products/test-product-1");
  const range = visitor.getByRole("region", { name: "Product Range" });
  await expect(range.getByRole("heading", { level: 3 })).toHaveText(["Test Model 1"]);
  const button = range.getByRole("button", { name: "View details of Test Model 1" });
  await button.click();
  const window_ = visitor.getByRole("dialog", { name: "Test Model 1" });
  for (const text of ["100 LPH", "Rs 40,000", "The small one.", "Tank", "50 litres", "Easy filter change"])
    await expect(window_.getByText(text, { exact: true }), text).toBeVisible();
  await window_.getByRole("button", { name: "Show photo 2: The back" }).click();
  await expect(window_.getByRole("button", { name: "View larger photo: The back" })).toBeVisible();
  const chat = await window_.getByRole("link", { name: /WhatsApp/ }).getAttribute("href");
  expect(new URL(chat!).searchParams.get("text")).toBe(
    "Hi, I would like details of Test Model 1 (Test Product 1).",
  );
  await visitor.keyboard.press("Escape");
  await expect(window_).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await window_.getByRole("link", { name: "Enquire now about Test Model 1" }).click();
  const quote = visitor.getByRole("dialog", { name: "Request a quote" });
  await expect(quote.getByLabel("What do you need?")).toHaveValue("Test Product 1");
  await expect(quote.getByLabel("Anything else we should know?")).toHaveValue(
    "I am asking about Test Model 1.",
  );
});

test("the page of a service shows its jobs, its places and the products that belong to it", async ({
  browser,
}) => {
  const visitor = await newVisitor(browser);
  await visitor.goto("/services/test-service-1");
  const main = visitor.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Test Service 1");
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Service Overview",
    "What we do",
    /^Why choose /,
    "Related products",
    "Ask us about Test Service 1",
  ]);
  const overview = visitor.getByRole("region", { name: "Service Overview" });
  await expect(overview.locator("p").first()).toHaveText("What the service is.");
  await expect(overview.getByRole("heading", { name: "Suitable for" })).toBeVisible();
  await expect(overview.getByRole("listitem")).toHaveText(["Homes", "Factories"]);
  const jobs = visitor.getByRole("region", { name: "What we do" });
  await expect(jobs.getByRole("listitem")).toHaveText(SERVICE.includes as string[]);
  const related = visitor.getByRole("navigation", { name: "Related products" }).getByRole("link");
  await expect(related).toHaveCount(2);
  await expect(related.nth(0)).toContainText("Test Product 1");
  await expect(related.nth(1)).toContainText("Test Product 6");
  // "Enquire now" at the top and the band at the end both choose this service.
  for (const link of await main.getByRole("link", { name: "Enquire now about Test Service 1" }).all())
    await expect(link).toHaveAttribute("href", "/request-a-quote?item=test-service-1");

  // A service without jobs, places and products leaves those parts out.
  await visitor.goto("/services/test-service-2");
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Service Overview",
    /^Why choose /,
    "Ask us about Test Service 2",
  ]);
});

test("a project photo on the homepage opens large, moves on in a circle and leads to its product", async ({
  browser,
}) => {
  const visitor = await newVisitor(browser);
  await visitor.goto("/");
  const projects = visitor.getByRole("region", { name: "Completed projects" });
  await expect(projects.getByRole("button", { name: /View larger photo/ })).toHaveCount(3);
  await projects.getByRole("button", { name: "View larger photo: 200 LPH: Test Project 2" }).click();
  const large = visitor.getByRole("dialog", { name: "Project photo" });
  await expect(large.getByText("Photo 2 of 3")).toBeVisible();
  await expect(large.getByRole("button", { name: "Close photo" })).toBeFocused();
  await expect(large.getByRole("img", { name: "The back" })).toBeVisible();
  await expect(large.getByRole("link")).toHaveCount(0);
  await large.getByRole("button", { name: "Next photo" }).click();
  await expect(large.getByText("Photo 3 of 3")).toBeVisible();
  await large.getByRole("button", { name: "Next photo" }).click();
  await expect(large.getByText("Photo 1 of 3")).toBeVisible();
  await large.getByRole("button", { name: "Previous photo" }).click();
  await expect(large.getByText("Photo 3 of 3")).toBeVisible();
  // A press beside the photo closes it.
  await visitor.mouse.click(5, 400);
  await expect(large).toBeHidden();

  await projects.getByRole("button", { name: "View larger photo: 100 LPH: Test Project 1" }).click();
  await large.getByRole("link", { name: "Test Product 1" }).click();
  await expect(visitor).toHaveURL(`${SITE}/products/test-product-1`);
  await expect(visitor.getByRole("heading", { level: 1, name: "Test Product 1" })).toBeVisible();
  await expect(large).toHaveCount(0);
});
