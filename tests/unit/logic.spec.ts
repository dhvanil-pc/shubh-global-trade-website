import { expect, test } from "@playwright/test";
import { formatPhone } from "../../src/config/settings";
import { catalogSeed } from "../../src/content/catalog-seed";
import { clients } from "../../src/content/clients";
import { capacityBar, covers, lphAt, SIZE_STEPS, stepSize, toPercent } from "../../src/lib/catalog/capacity";
import { getSavedCatalog } from "../../src/lib/catalog/fallback";
import { buildInquiryEmail } from "../../src/lib/inquiry/email-content";
import { createRateLimiter } from "../../src/lib/inquiry/rate-limit";
import { looksAutomated } from "../../src/lib/inquiry/spam";
import { productFromRow, productToRow } from "../../src/lib/catalog/rows";
import { productSchema, serviceSchema, slugify } from "../../src/schemas/catalog";
import { isPhoneNumber } from "../../src/schemas/inquiry";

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
});

test("web addresses are made from names", () => {
  expect(slugify("Commercial RO Systems")).toBe("commercial-ro-systems");
  expect(slugify("  STP & ETP -- Maintenance! ")).toBe("stp-and-etp-maintenance");
});

test("saved catalogue passes the admin rules and hides drafts", () => {
  for (const product of catalogSeed.products) {
    expect(productSchema.safeParse(product).error?.issues ?? [], product.slug).toEqual([]);
    expect(productFromRow({ id: product.id, ...productToRow(product) })).toEqual(product);
  }
  for (const service of catalogSeed.services) {
    expect(serviceSchema.safeParse(service).error?.issues ?? [], service.slug).toEqual([]);
  }
  expect(getSavedCatalog().products.map((product) => product.slug)).toEqual([
    "commercial-ro",
    "industrial-ro",
    "water-softener",
    "residential-ro",
  ]);
  expect(clients).toHaveLength(9);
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
  const covering = getSavedCatalog().products.filter((product) => covers(product, 250));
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

test("inquiry emails escape what visitors type", () => {
  const { html, text } = buildInquiryEmail("Quote", [
    ["Name", '<img src=x onerror="alert(1)">'],
    ["Email", ""],
  ]);
  expect(html).not.toContain("<img");
  expect(text).not.toContain("Email");
});
