import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { insert, JSON_LISTS, seedSql } from "../../scripts/seed-sql";
import { plainRupees } from "../../src/lib/seo/structured-data";
import { formatAgo, formatToday, formatWhen, fromFields, toFields } from "@/lib/admin/dates";
import { catalogSeed } from "../../src/content/catalog-seed";
import { savedClients } from "../../src/content/clients";
import { savedFaqs } from "../../src/content/faqs";
import { savedPages } from "../../src/content/page-meta";
import { savedProjects } from "../../src/content/projects";
import { savedSettings } from "../../src/content/site-settings";
import { toCsv } from "../../src/lib/admin/csv";
import { enquiryLinks, followUpOf } from "../../src/lib/admin/enquiry-links";
import {
  ALL_ENQUIRIES,
  dateRange,
  enquiriesFilePath,
  enquiriesPath,
  viewFrom,
} from "../../src/lib/admin/enquiry-view";
import { itemEntry, pageEntry, remarksOn } from "../../src/lib/admin/seo-entries";
import { findUnsupported, hasContactDetails } from "../../src/lib/ai/instructions";
import { keepFacts } from "../../src/lib/ai/keep-facts";
import { capacityBar, covers, lphAt, SIZE_STEPS, stepSize, toPercent } from "../../src/lib/catalog/capacity";
import { buildInquiryEmail } from "../../src/lib/inquiry/email-content";
import { networkOf } from "../../src/lib/inquiry/network";
import { createRateLimiter } from "../../src/lib/inquiry/rate-limit";
import { looksAutomated } from "../../src/lib/inquiry/spam";
import { productFromRow, productToRow, searchWordsToRow } from "../../src/lib/catalog/rows";
import {
  formatPhone,
  isPhoneNumber,
  mapPoint,
  openingRows,
  servingText,
  toInternational,
} from "../../src/lib/site/contact";
import {
  clientFromRow,
  clientToRow,
  faqFromRow,
  faqToRow,
  projectFromRow,
  projectToRow,
  settingsFromRow,
  settingsToRow,
  websiteSeoFromRow,
  websiteSeoToRow,
} from "../../src/lib/site/rows";
import { slugify } from "../../src/lib/slugify";
import { productSchema, serviceSchema } from "../../src/schemas/catalog";
import {
  clientSchema,
  faqSchema,
  itemSeoSchema,
  pageSeoSchema,
  projectSchema,
  settingsSchema,
  websiteSeoSchema,
} from "../../src/schemas/site";

const shownProducts = catalogSeed.products.filter((product) => product.isPublished);

test("the dashboard says how long ago something was", () => {
  const now = new Date("2026-12-27T10:00:00Z");
  const before = (minutes: number) =>
    formatAgo(new Date(now.getTime() - minutes * 60_000).toISOString(), now);
  expect([0, 1, 59, 60, 24 * 60, 6 * 24 * 60, 8 * 24 * 60].map(before)).toEqual([
    "Just now",
    "1 minute ago",
    "59 minutes ago",
    "1 hour ago",
    "1 day ago",
    "6 days ago",
    "19 Dec",
  ]);
  // The day changes at midnight in India, not in London.
  expect(formatToday(new Date("2026-12-27T19:00:00Z"))).toBe("Monday, 28 December 2026");
});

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
  for (const typed of [
    "98988 17740",
    "09898817740",
    "919898817740",
    "+91 98988 17740",
    "+91 098988 17740",
    "0091 98988 17740",
  ]) {
    expect(isPhoneNumber(typed), typed).toBe(true);
    expect(toInternational(typed), typed).toBe("+919898817740");
  }
  expect(toInternational("+44 20 7946 0958")).toBe("+442079460958");
});

test("a price becomes search data only when it is one plain price", () => {
  expect(["₹45,000", "45000", "Rs. 45,000/-", "₹ 1,25,000.50"].map(plainRupees)).toEqual([
    45000, 45000, 45000, 125000.5,
  ]);
  for (const price of [null, "", "From ₹45,000", "₹45,000 to ₹60,000", "On request", "0"]) {
    expect(plainRupees(price), String(price)).toBeNull();
  }
});

test("web addresses are made from names", () => {
  expect(slugify("Commercial RO Systems")).toBe("commercial-ro-systems");
  expect(slugify("  Repair & Service -- Pumps! ")).toBe("repair-and-service-pumps");
});

test("saved catalogue passes the admin rules and hides drafts", () => {
  for (const product of catalogSeed.products) {
    expect(productSchema.safeParse(product).error?.issues ?? [], product.slug).toEqual([]);
    // Saving a product leaves its words in Google alone: those belong to SEO Settings.
    expect(Object.keys(productToRow(product)).filter((column) => column.startsWith("seo_"))).toEqual([]);
    const row = { id: product.id, ...productToRow(product), ...searchWordsToRow(product) };
    expect(productFromRow(row)).toEqual(product);
  }
  for (const { slug, seoTitle, seoDescription } of [...catalogSeed.products, ...catalogSeed.services]) {
    const words = { title: seoTitle, description: seoDescription };
    expect(itemSeoSchema.safeParse(words).error?.issues ?? [], slug).toEqual([]);
  }
  for (const service of catalogSeed.services) {
    expect(serviceSchema.safeParse(service).error?.issues ?? [], service.slug).toEqual([]);
  }
  expect(shownProducts.map((product) => product.slug)).toEqual([
    "commercial-ro",
    "industrial-ro",
    "water-softener",
    "residential-ro",
    "pressure-pump",
  ]);
});

test("the seed file is up to date, and an empty list keeps the kind of its column", () => {
  const file = (name: string) => readFileSync(join(__dirname, "../../supabase", name), "utf8");
  // After a change in src/content: npm run seed:sql
  expect(file("3_seed.sql")).toBe(seedSql());

  // PostgreSQL reads '{}' as an empty list of text, but as an object in a JSON column, which then refuses the row.
  expect(insert("products", [{ features: [], faqs: [] }])).toContain("('{}', '[]'::jsonb)");
  const listsInSchema = file("1_schema.sql").matchAll(/jsonb_typeof\((\w+)\) = 'array'/g);
  expect(new Set(JSON_LISTS)).toEqual(new Set([...listsInSchema].map(([, column]) => column)));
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
  // The first logo ships with the website, so it is never stored, and its white letters never join another logo.
  expect(settingsToRow(savedSettings)).toMatchObject({ logo: null, logo_on_dark: null });
  const logo = { ...savedSettings.logo, src: "/images/projects/utc-ro-system.webp" };
  const own = settingsToRow({ ...savedSettings, logo });
  expect(settingsFromRow(own)).toMatchObject({ logo, logoOnDark: null });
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

test("the codes of Google and Bing are found in the line people copy", () => {
  const nothing = { shareImage: null, googleCode: null, bingCode: null };
  const check = (values: object) => websiteSeoSchema.safeParse({ ...nothing, ...values });
  const google = "aB3_dE-fGhIjKlMnOpQrStUvWxYz0123456789abcde";
  const bing = "0123456789ABCDEF0123456789ABCDEF";
  const googleTag = `<meta name="google-site-verification" content="${google}" />`;
  const bingTag = `<meta name="msvalidate.01" content="${bing}" />`;
  for (const typed of [googleTag, google, ` ${google} `])
    expect(check({ googleCode: typed }).data?.googleCode, typed).toBe(google);
  expect(check({ bingCode: bingTag }).data?.bingCode).toBe(bing);
  expect(check({ googleCode: "", bingCode: "" }).data).toEqual(nothing);
  for (const wrong of [bingTag, "hello", '"><script>alert(1)</script>', `${google}">`])
    expect(check({ googleCode: wrong }).success, wrong).toBe(false);
  expect(check({ bingCode: googleTag }).success).toBe(false);

  const picture = { src: "/images/brand/share.jpg", alt: "RO plant", width: 1200, height: 630 };
  const all = { shareImage: picture, googleCode: google, bingCode: bing };
  expect(websiteSeoFromRow(websiteSeoToRow(all))).toEqual(all);
  // A database made before these settings existed has none of them.
  expect(websiteSeoFromRow({})).toEqual(nothing);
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

test("a photo may keep its left or right side in view", () => {
  const read = (focus: string) =>
    productSchema.safeParse({
      ...catalogSeed.products[0],
      images: [{ src: "/images/products/photo.webp", alt: "Photo", fit: "cover", focus }],
    });
  expect(read("left").data?.images[0].focus).toBe("left");
  expect(read("top").success).toBe(false);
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
  expect(looksAutomated({ website: "", typingMs: 10_000 })).toBe(false);
  expect(looksAutomated({ website: "x", typingMs: 10_000 })).toBe(true);
  expect(looksAutomated({ website: "", typingMs: 500 })).toBe(true);
  // A form that was left open for three days is still a person's.
  expect(looksAutomated({ website: "", typingMs: 3 * 24 * 3_600_000 })).toBe(false);

  const isAllowed = createRateLimiter({ limit: 2, windowMs: 1000 });
  expect([
    isAllowed("a", 0),
    isAllowed("a", 1),
    isAllowed("a", 2),
    isAllowed("b", 2),
    isAllowed("a", 1500),
  ]).toEqual([true, true, false, true, true]);
  isAllowed("c", 0);
  isAllowed("c", 1);
  isAllowed.forget("c");
  expect(isAllowed("c", 2)).toBe(true);
});

test("one IPv6 connection counts as one visitor, and a try that could not be checked is taken back", () => {
  const home = networkOf("2401:4900:1c5a:0b2f:9d1e:33ff:fe0a:1");
  expect(home).toBe("2401:4900:1c5a:b2f");
  expect(networkOf("2401:4900:1C5A:b2f::77")).toBe(home);
  expect(networkOf("2401:4900:1c5a:b30::77")).not.toBe(home);
  expect(networkOf("2401:4900::1")).toBe("2401:4900:0:0");
  for (const same of ["203.0.113.7", "::ffff:203.0.113.7", "unknown"]) expect(networkOf(same)).toBe(same);

  const isAllowed = createRateLimiter({ limit: 1, windowMs: 1000 });
  isAllowed("a", 0);
  isAllowed.takeBack("a");
  isAllowed.takeBack("nobody");
  expect([isAllowed("a", 1), isAllowed("a", 2)]).toEqual([true, false]);
});

test("a flood of made-up addresses cannot fill the memory of a limit, and does not free the one it is about", () => {
  const isAllowed = createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 3 });
  expect(isAllowed("guesser", 0)).toBe(true);
  for (const [turn, address] of ["a", "b", "c", "d", "e"].entries()) {
    expect(isAllowed(address, turn)).toBe(true);
    // Whoever keeps trying is never the one that is forgotten.
    expect(isAllowed("guesser", turn)).toBe(false);
  }
  // Three are remembered: the oldest one is a stranger again.
  expect([isAllowed("a", 9), isAllowed("e", 9)]).toEqual([true, false]);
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

test("the date and time of a follow-up are Indian time, wherever the browser is", () => {
  expect(fromFields("2026-12-28", "10:00")).toBe("2026-12-28T04:30:00.000Z");
  // Just after midnight in India it is still the day before in London.
  expect(toFields("2026-12-27T18:45:00Z")).toEqual({ date: "2026-12-28", time: "00:15" });
  expect(fromFields("", "10:00")).toBeNull();
  expect(fromFields("2026-12-28", "")).toBeNull();
  const now = new Date("2026-12-27T12:00:00Z");
  expect(formatWhen("2026-12-28T04:30:00Z", now)).toBe("Tomorrow, 10:00 AM");
});

test("the AI keeps to what it was told: other sizes and certificates are left out, sentences are marked", () => {
  const { texts, check, leftOut } = keepFacts(
    {
      shortDescription: "RO plant for hotels, 500 LPH.",
      description: "It has a 2-year warranty.",
      capacity: "750 LPH",
      features: ["Steel frame", "ISO 9001 certified"],
      specifications: [
        { label: "Output", value: "500 LPH" },
        { label: "Recovery", value: "75%" },
      ],
    },
    "RO plant for hotels, 500 LPH, steel frame",
  );
  expect(texts).toEqual({
    shortDescription: "RO plant for hotels, 500 LPH.",
    description: "It has a 2-year warranty.",
    capacity: "",
    features: ["Steel frame"],
    specifications: [{ label: "Output", value: "500 LPH" }],
  });
  expect(Object.keys(check)).toEqual(["description"]);
  expect(check.description).toContain("2-year");
  expect(leftOut.join(" ")).toMatch(/750.*75%|75%.*750/);
});

test("the list of enquiries stands in its address, and nonsense in it is ignored", () => {
  expect(enquiriesPath(ALL_ENQUIRIES)).toBe("/sgtadmin/enquiries");
  const view = viewFrom({ status: "follow_up", q: " asha ", date: "custom", from: "2026-12-01", page: "3" });
  expect(view).toMatchObject({ status: "follow_up", query: "asha", from: "2026-12-01", to: "", sort: "due" });
  expect(viewFrom(Object.fromEntries(new URL(enquiriesPath(view), "https://x.in").searchParams))).toEqual(
    view,
  );
  // The file holds all pages.
  expect(enquiriesFilePath({ ...view, open: "1" })).toBe(
    "/sgtadmin/enquiries/export?status=follow_up&q=asha&date=custom&from=2026-12-01",
  );
  const nonsense = { status: "x", date: "soon", from: "2026-99-99", sort: "size", page: "-4", q: ["a", "b"] };
  expect(viewFrom(nonsense)).toEqual(ALL_ENQUIRIES);
});

test("the dates of the enquiry list are days in India", () => {
  // Half past one at night in India, still the day before in London.
  const now = new Date("2026-12-26T20:00:00Z");
  const range = (dates: "" | "today" | "7" | "month" | "custom", from = "", to = "") =>
    dateRange({ dates, from, to }, now);
  const time = (iso: string | null) => iso && new Date(iso).toISOString();
  expect(range("")).toEqual({ from: null, before: null });
  expect(time(range("today").from)).toBe("2026-12-26T18:30:00.000Z");
  expect(time(range("7").from)).toBe("2026-12-20T18:30:00.000Z");
  expect(time(range("month").from)).toBe("2026-11-30T18:30:00.000Z");
  const own = range("custom", "2026-12-05", "2026-12-03");
  expect([own.from, own.before].map(time)).toEqual(["2026-12-02T18:30:00.000Z", "2026-12-05T18:30:00.000Z"]);
});

test("a number is complete before it is called, and a line without digits is no number", () => {
  const enquiry = { name: "Asha", item: "Industrial RO" };
  expect(enquiryLinks({ ...enquiry, phone: "098988 12345" }, "Our company")).toMatchObject({
    hasNumber: true,
    number: "+91 98988 12345",
    call: "tel:+919898812345",
  });
  expect(enquiryLinks({ ...enquiry, phone: "---" }, "Our company")).toMatchObject({
    hasNumber: false,
    number: "---",
  });
});

test("a follow-up counts only while the status is Follow-up", () => {
  const at = "2026-12-28T10:00:00Z";
  const due = Date.parse(at);
  expect(followUpOf({ status: "follow_up", followUpAt: at }, due - 1)).toEqual({ at, isOverdue: false });
  expect(followUpOf({ status: "follow_up", followUpAt: at }, due + 1)).toEqual({ at, isOverdue: true });
  expect(followUpOf({ status: "contacted", followUpAt: at }, due + 1)).toEqual({
    at: null,
    isOverdue: false,
  });
  expect(followUpOf({ status: "follow_up", followUpAt: null }, due)).toEqual({ at: null, isOverdue: false });
});

test("the enquiry file opens safely in Excel", () => {
  const cells = [
    "+91 98765 43210",
    '=HYPERLINK("x")',
    "@name",
    "Sargasan, Gandhinagar",
    'He said "hi"',
    "હોટલ",
  ];
  expect(toCsv([cells])).toBe(
    `\uFEFF+91 98765 43210,"'=HYPERLINK(""x"")",'@name,"Sargasan, Gandhinagar","He said ""hi""",હોટલ\r\n`,
  );
});

test("SEO Settings names missing and double words, and says where the usual ones come from", () => {
  const page = (path: string, title: string, description: string) =>
    pageEntry({ path, name: path, title, description });
  const item = {
    id: "1",
    name: "RO plant",
    slug: "ro",
    subtitle: "For hotels.",
    image: null,
    isPublished: true,
  };
  const product = itemEntry("products", { ...item, title: null, description: null }, "Company");
  const [about, contact, empty] = [
    page("/about", "Same title", "One text."),
    page("/contact", "same title ", "Other text."),
    page("/faqs", "", "x".repeat(171)),
  ];
  const all = [about, contact, empty, product];
  const words = (entry: typeof about) => remarksOn(entry, all).map(({ text }) => text);
  expect(words(about)).toEqual(["Same title as /contact"]);
  expect(words(empty)).toEqual(["No title", "Long text"]);
  expect(words(product)).toEqual(["Uses name and subtitle"]);
  expect(remarksOn(product, all).some(({ isProblem }) => isProblem)).toBe(false);
});

test("the places we serve read well, whatever their order in the panel", () => {
  expect(servingText(["Gandhinagar", "Ahmedabad", "Gujarat"])).toBe(
    "Ahmedabad • Gandhinagar • Across Gujarat",
  );
  expect(servingText(["Gujarat"])).toBe("Serving across Gujarat");
});

test("the pin of the map gives the place of the shop, and a map without a pin gives none", () => {
  expect(mapPoint(savedSettings)).toEqual({ latitude: 23.19206, longitude: 72.60184 });
  expect(mapPoint({ ...savedSettings, mapEmbedUrl: null })).toBeNull();
  expect(mapPoint({ ...savedSettings, mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m2" })).toBeNull();
});
