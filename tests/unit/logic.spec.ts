import { expect, test } from "@playwright/test";
import { catalogSeed } from "../../src/content/catalog-seed";
import { savedClients } from "../../src/content/clients";
import { savedFaqs } from "../../src/content/faqs";
import { savedPages } from "../../src/content/page-meta";
import { savedProjects } from "../../src/content/projects";
import { savedSettings } from "../../src/content/site-settings";
import { findUnsupported, hasContactDetails } from "../../src/lib/ai/instructions";
import { capacityBar, covers, lphAt, SIZE_STEPS, stepSize, toPercent } from "../../src/lib/catalog/capacity";
import { buildInquiryEmail } from "../../src/lib/inquiry/email-content";
import { createRateLimiter } from "../../src/lib/inquiry/rate-limit";
import { looksAutomated } from "../../src/lib/inquiry/spam";
import { productFromRow, productToRow } from "../../src/lib/catalog/rows";
import { formatPhone, openingRows } from "../../src/lib/site/contact";
import {
  clientFromRow,
  clientToRow,
  faqFromRow,
  faqToRow,
  projectFromRow,
  projectToRow,
  settingsFromRow,
  settingsToRow,
} from "../../src/lib/site/rows";
import { slugify } from "../../src/lib/slugify";
import { productSchema, serviceSchema } from "../../src/schemas/catalog";
import { isPhoneNumber, toInternational } from "../../src/schemas/inquiry";
import {
  clientSchema,
  faqSchema,
  pageSeoSchema,
  projectSchema,
  settingsSchema,
} from "../../src/schemas/site";

const shownProducts = catalogSeed.products.filter((product) => product.isPublished);

test("phone numbers", () => {
  for (const good of [
    "98988 17740",
    "+91 98988 17740",
    "09898817740",
    "919898817740",
    "079 2322 1234",
    "+44 20 7946 0958",
  ]) {
    expect(isPhoneNumber(good), good).toBe(true);
  }
  for (const bad of ["12345", "abcdefghij", "98988 1774", "+91 98988", "98988177401234"]) {
    expect(isPhoneNumber(bad), bad).toBe(false);
  }
  expect(formatPhone("+919898817740")).toBe("+91 98988 17740");
  for (const typed of ["98988 17740", "09898817740", "919898817740", "+91 98988 17740"])
    expect(toInternational(typed), typed).toBe("+919898817740");
  expect(toInternational("+44 20 7946 0958")).toBe("+442079460958");
});

test("web addresses are made from names", () => {
  expect(slugify("Commercial RO Systems")).toBe("commercial-ro-systems");
  expect(slugify("  Repair & Service -- Pumps! ")).toBe("repair-and-service-pumps");
});

test("saved catalogue passes the admin rules and hides drafts", () => {
  for (const product of catalogSeed.products) {
    expect(productSchema.safeParse(product).error?.issues ?? [], product.slug).toEqual([]);
    expect(productFromRow({ id: product.id, ...productToRow(product) })).toEqual(product);
  }
  for (const service of catalogSeed.services) {
    expect(serviceSchema.safeParse(service).error?.issues ?? [], service.slug).toEqual([]);
  }
  expect(shownProducts.map((product) => product.slug)).toEqual([
    "commercial-ro",
    "industrial-ro",
    "water-softener",
    "residential-ro",
  ]);
});

test("saved projects, clients, questions and settings pass the admin rules", () => {
  for (const project of savedProjects) {
    expect(projectSchema.safeParse(project).error?.issues ?? [], project.title).toEqual([]);
    expect(projectFromRow({ id: project.id, ...projectToRow(project) })).toEqual(project);
  }
  for (const client of savedClients) {
    expect(clientSchema.safeParse(client).error?.issues ?? [], client.name).toEqual([]);
    expect(clientFromRow({ id: client.id, ...clientToRow(client) })).toEqual(client);
  }
  for (const faq of savedFaqs) {
    expect(faqSchema.safeParse(faq).error?.issues ?? [], faq.question).toEqual([]);
    expect(faqFromRow({ id: faq.id, ...faqToRow(faq) })).toEqual(faq);
  }
  for (const page of savedPages) {
    expect(pageSeoSchema.safeParse(page).error?.issues ?? [], page.path).toEqual([]);
  }
  expect(settingsSchema.parse(savedSettings)).toEqual(savedSettings);
  expect(settingsFromRow(settingsToRow(savedSettings))).toEqual(savedSettings);
  expect(savedClients).toHaveLength(9);
});

test("settings accept what people really paste, and nothing else", () => {
  const check = (values: object) => settingsSchema.safeParse({ ...savedSettings, ...values });
  const map = savedSettings.mapEmbedUrl!;
  expect(
    check({ mapEmbedUrl: `<iframe src="${map.replaceAll("&", "&amp;")}" width="600"></iframe>` }),
  ).toMatchObject({
    data: { mapEmbedUrl: map },
  });
  expect(check({ mapEmbedUrl: "https://example.com/maps/embed?pb=1" }).success).toBe(false);
  expect(check({ instagramUrl: "instagram.com/shop" })).toMatchObject({
    data: { instagramUrl: "https://instagram.com/shop" },
  });
  expect(check({ instagramUrl: "https://instagram.com.example.com/shop" }).success).toBe(false);
  expect(check({ facebookUrl: "javascript:alert(1)" }).success).toBe(false);
  const late = { ...savedSettings.hours, Monday: { opens: "18:00", closes: "09:00" } };
  expect(check({ hours: late }).success).toBe(false);
});

test("days with the same opening hours share one line", () => {
  expect(openingRows(savedSettings.hours)).toHaveLength(2);
  const closedOnSunday = { ...savedSettings.hours, Sunday: null };
  expect(JSON.stringify(openingRows(closedOnSunday))).toContain("Closed");
});

test("photos may not point to other websites", () => {
  const withImage = (src: string) =>
    productSchema.safeParse({ ...catalogSeed.products[0], images: [{ src, alt: "Photo", fit: "cover" }] })
      .success;
  expect(withImage("/images/products/commercial-ro.webp")).toBe(true);
  expect(withImage("https://example.com/photo.jpg")).toBe(false);
  expect(withImage("javascript:alert(1)")).toBe(false);
});

test("capacity bars stay on the scale", () => {
  expect(capacityBar({ capacityMinLph: 100, capacityMaxLph: 10_000 })).toEqual({ left: 25, width: 50 });
  expect(capacityBar({ capacityMinLph: null, capacityMaxLph: null })).toBeNull();
  const huge = capacityBar({ capacityMinLph: 500_000, capacityMaxLph: 900_000 });
  expect(huge!.left + huge!.width).toBeLessThanOrEqual(100);
});

test("the capacity slider gives sensible values and matches", () => {
  expect([lphAt(0), lphAt(25), lphAt(50), lphAt(100)]).toEqual([10, 100, 1_000, 100_000]);
  expect(lphAt(35)).toBe(250);
  const covering = shownProducts.filter((product) => covers(product, 250));
  expect(covering.map((product) => product.slug)).toEqual(["commercial-ro", "water-softener"]);
});

test("size buttons land exactly on the listed sizes", () => {
  for (const size of SIZE_STEPS) expect(lphAt(toPercent(size))).toBe(size);
  expect(stepSize(250, 1)).toBe(500);
  expect(stepSize(300, -1)).toBe(250);
  expect(stepSize(100_000, 1)).toBe(100_000);
});

test("spam checks", () => {
  const now = 1_000_000;
  expect(looksAutomated({ website: "", startedAt: now - 10_000 }, now)).toBe(false);
  expect(looksAutomated({ website: "x", startedAt: now - 10_000 }, now)).toBe(true);
  expect(looksAutomated({ website: "", startedAt: now - 500 }, now)).toBe(true);

  const isAllowed = createRateLimiter({ limit: 2, windowMs: 1000 });
  expect([
    isAllowed("a", 0),
    isAllowed("a", 1),
    isAllowed("a", 2),
    isAllowed("b", 2),
    isAllowed("a", 1500),
  ]).toEqual([true, true, false, true, true]);
});

test("numbers and promises that the AI added are found", () => {
  const given = "RO plant 500 LPH, 50,000 litres, ૨૫૦ LPH, १० साल, two pumps, price on request";
  for (const fine of [
    "An RO plant for 500 LPH (litres per hour).",
    "50000 litres",
    "250 LPH for 10 rooms with 2 pumps. Prices are on request.",
    "Water with less scale, for one building. CO2 is not used.",
  ])
    expect(findUnsupported(fine, given), fine).toEqual([]);
  expect(
    findUnsupported("1,000 LPH with a 2-year Warranty, 2.5 bar, free visit and ISO parts.", given),
  ).toEqual(["1,000 LPH", "2.5 bar", "warranty", "free", "ISO"]);
  expect(findUnsupported("Ready in seven days, guaranteed. 500 LPH, 500 LPH.", "a plant")).toEqual([
    "7 days",
    "500 LPH",
    "guaranteed",
  ]);
});

test("phone numbers and email addresses do not go to the AI", () => {
  for (const personal of [
    "call 98765 43210",
    "+919876543210",
    "+91-98765-43210",
    "09876543210",
    "૯૮૭૬૫૪૩૨૧૦",
    "write to ram@example.com",
  ])
    expect(hasContactDetails(personal), personal).toBe(true);
  for (const fine of ["100 250 500 1000 LPH", "50,000 LPH at 150 to 300 PSI", "PIN 382421", "98,765 litres"])
    expect(hasContactDetails(fine), fine).toBe(false);
});

test("inquiry emails escape what visitors type", () => {
  const { html, text } = buildInquiryEmail("Quote", [
    ["Name", '<img src=x onerror="alert(1)">'],
    ["Email", ""],
  ]);
  expect(html).not.toContain("<img");
  expect(text).not.toContain("Email");
});
