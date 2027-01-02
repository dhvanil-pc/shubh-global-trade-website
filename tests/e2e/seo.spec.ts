import { expect, test, type Page } from "@playwright/test";

/**
 * What search engines read, on every page of the sitemap and without JavaScript. Unique titles, lengths, old
 * addresses and the share pictures chosen in the panel are checked in pages.spec.ts and round-trip.spec.ts.
 */
const CONNECTED = "http://localhost:3101";
const CONTROL = "http://127.0.0.1:3999/control";
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type Data = Record<string, unknown> & { "@type"?: string | string[] };

/** What Google needs before it uses a kind of data, wherever it stands. */
const REQUIRED: Record<string, string[]> = {
  Organization: ["name", "url", "logo"],
  LocalBusiness: ["@id", "name", "address", "telephone", "url"],
  PostalAddress: ["streetAddress", "addressLocality", "addressRegion", "postalCode", "addressCountry"],
  OpeningHoursSpecification: ["dayOfWeek", "opens", "closes"],
  WebSite: ["name", "url"],
  Service: ["name", "description", "url", "image", "areaServed", "provider"],
  Product: ["name", "description", "url", "image", "offers"],
  BlogPosting: [
    "headline",
    "description",
    "url",
    "image",
    "datePublished",
    "dateModified",
    "author",
    "publisher",
  ],
  Offer: ["price", "priceCurrency", "url", "seller"],
  PropertyValue: ["name", "value"],
  GeoCoordinates: ["latitude", "longitude"],
  BreadcrumbList: ["itemListElement"],
  ItemList: ["itemListElement"],
  ListItem: ["position", "name"],
  FAQPage: ["mainEntity"],
  Question: ["name", "acceptedAnswer"],
  Answer: ["text"],
};

/** Every part of the data that has a type of its own, however deep it stands. */
function partsOf(value: unknown): Data[] {
  if (Array.isArray(value)) return value.flatMap(partsOf);
  if (typeof value !== "object" || value === null) return [];
  const inside = Object.values(value).flatMap(partsOf);
  return "@type" in value ? [value as Data, ...inside] : inside;
}
const kindsOf = (data: Data) => [data["@type"]].flat() as string[];
/** Without spaces, because an answer in paragraphs has other ones on the page than in the data. */
const lettersOf = (text: string) => text.replace(/\s+/g, "");

const addressesIn = (sitemap: string) => [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((loc) => loc[1]);
const pathOf = (address: string) => new URL(address).pathname;

async function read(page: Page, address: string) {
  const status = (await page.goto(address, { waitUntil: "domcontentloaded" }))!.status();
  const found = await page.evaluate(() => {
    const all = <T extends Element>(selector: string) => [...document.querySelectorAll<T>(selector)];
    const meta: Record<string, string> = {};
    for (const tag of all<HTMLMetaElement>("head meta"))
      meta[tag.name || tag.getAttribute("property") || ""] = tag.content;
    return {
      meta,
      language: document.documentElement.lang,
      title: document.title,
      canonical: all<HTMLLinkElement>("head link[rel=canonical]").map((link) => link.href),
      levels: all("h1, h2, h3, h4, h5, h6").map((heading) => Number(heading.tagName[1])),
      links: all("a[href^='/']").map((link) => link.getAttribute("href")!),
      ids: all("[id]").map((part) => part.id),
      words: document.querySelector("main")?.textContent ?? "",
      data: all("script[type='application/ld+json']").map((script) => script.textContent),
      // Only words of the page: scripts would repeat the data itself.
      text: all("body > :not(script), title")
        .map((part) => {
          const copy = part.cloneNode(true) as Element;
          copy.querySelectorAll("script, style").forEach((inside) => inside.remove());
          return copy.textContent;
        })
        .join(" "),
    };
  });
  const data: Data[] = found.data.map((json) => JSON.parse(json));
  return { ...found, status, data, text: lettersOf(found.text) };
}

function checkData(where: string, { data, text }: Awaited<ReturnType<typeof read>>) {
  for (const part of partsOf(data)) {
    const kinds = kindsOf(part);
    for (const kind of kinds) {
      expect(Object.keys(REQUIRED), where).toContain(kind);
      for (const field of REQUIRED[kind]) {
        const values = [part[field]].flat().filter((value) => value !== undefined && value !== "");
        expect(values, `${where}: ${field} of ${kind}`).not.toHaveLength(0);
      }
    }
    // Data may only say what the page says too.
    for (const words of [part.name, part.streetAddress, kinds.includes("Answer") && part.text]) {
      if (words) expect(text.includes(lettersOf(String(words))), `${where} shows: ${words}`).toBe(true);
    }
    for (const field of ["url", "item", "image", "logo"]) {
      for (const address of [part[field] ?? []].flat())
        expect(address, `${where}: ${field}`).toMatch(/^https:\/\//);
    }
    if (Array.isArray(part.openingHoursSpecification)) {
      const days = part.openingHoursSpecification.flatMap((row: { dayOfWeek: string[] }) => row.dayOfWeek);
      expect(days.toSorted(), `${where}: days`).toEqual(WEEK.toSorted());
    }
  }
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every page is complete for search engines, and links lead straight to every page", async ({
    page,
    request,
  }) => {
    test.setTimeout(120_000);
    // Pictures and fonts do not matter here and would only make it slow.
    await page.route(/\/_next\/image|\.(?:webp|jpg|png|woff2)$/, (route) => route.abort());
    const listed = addressesIn(await (await request.get("/sitemap.xml")).text());
    const site = new URL(listed[0]).origin;
    expect(site).toMatch(/^https:/);
    const links = new Map<string, string>();
    const ids = new Map<string, string[]>();
    const pictures = new Set<string>();

    for (const address of listed) {
      const path = pathOf(address);
      const found = await read(page, path);
      const { meta } = found;
      expect(new URL(address).origin, path).toBe(site);
      expect(found.status, path).toBe(200);
      expect(found.language, path).toBe("en-IN");
      expect(found.canonical, path).toEqual([new URL(address).href]);
      expect(meta.robots, path).toMatch(/^index, follow/);
      expect(meta, path).toMatchObject({
        "og:title": found.title,
        "og:description": meta.description,
        "twitter:card": "summary_large_image",
        "twitter:title": found.title,
        "twitter:image": meta["og:image"],
      });
      expect(new URL(meta["og:url"]).href, path).toBe(new URL(address).href);
      expect(new URL(meta["og:image"]).origin, path).toBe(site);
      pictures.add(meta["og:image"]);
      const skipped = found.levels.filter((level, index) => level > (found.levels[index - 1] ?? 0) + 1);
      expect(skipped, `${path}: headings that skip a level`).toEqual([]);
      expect(found.words.trim().split(/\s+/).length, `${path}: words`).toBeGreaterThan(100);
      checkData(path, found);
      for (const link of found.links) if (!links.has(link)) links.set(link, path);
      ids.set(path, found.ids);
    }

    for (const [link, from] of links) {
      const { pathname, hash } = new URL(link, site);
      const answer = await request.get(link, { maxRedirects: 0 });
      expect(answer.status(), `${link} on ${from}`).toBe(200);
      if (hash) expect(ids.get(pathname), `${link} on ${from}`).toContain(hash.slice(1));
    }
    // A page that nothing leads to is hardly found, and one that is not in the sitemap was forgotten there.
    const linked = new Set([...links.keys()].map((link) => new URL(link, site).pathname));
    expect([...linked].toSorted()).toEqual(listed.map(pathOf).toSorted());
    for (const picture of pictures) {
      const { pathname, search } = new URL(picture);
      const answer = await request.get(pathname + search, { headers: { Accept: "*/*" } });
      expect([answer.status(), answer.headers()["content-type"]], picture).toEqual([200, "image/jpeg"]);
    }
  });

  test("a chosen item makes no second page, and a missing page stays out of search", async ({
    page,
    request,
  }) => {
    for (const query of ["?item=commercial-ro", "?item=none&capacity=5", "?utm_source=card"]) {
      const { canonical } = await read(page, `/request-a-quote${query}`);
      expect(
        canonical.map((address) => address.replace(new URL(address).origin, "")),
        query,
      ).toEqual(["/request-a-quote"]);
    }
    for (const path of ["/does-not-exist", "/products/none", "/services/none", "/blog/none"]) {
      const { status, title, meta, canonical } = await read(page, path);
      expect({ status, title, robots: meta.robots, canonical }, path).toEqual({
        status: 404,
        title: "Page not found",
        robots: "noindex",
        canonical: [],
      });
    }
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).not.toMatch(/disallow/i);
    expect(robots).toMatch(/^Sitemap: https:\/\/\S+\/sitemap\.xml$/m);
  });
});

test("a new product is ready for search engines by itself, and a hidden one is nowhere", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  const show = async (rows: object | "first") => {
    await request.post(CONTROL, { data: { rows } });
    // The website keeps what it has read until something is saved in the panel.
    await page.goto(`${CONNECTED}/sgtadmin/clients`);
    await page.getByRole("switch").first().click();
    await expect(page.getByText(/is now hidden/)).toBeVisible();
  };
  await page.goto(`${CONNECTED}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();

  const { tables } = await (await request.get(`${CONTROL}?rows=products,product_models`)).json();
  const photo = { src: "/images/projects/ro-100-lph.webp", alt: "Steel frame with blue filters" };
  const modelPhoto = { src: "/images/projects/ro-25-lph-unit.webp", alt: "Small unit with three filters" };
  const product = (number: number, values: object) => ({
    ...tables.products[0],
    id: `00000000-0000-4000-8000-00000000080${number}`,
    sort_order: number,
    updated_at: "2026-12-20T08:00:00.000Z",
    ...values,
  });
  const plain = product(1, {
    slug: "plain-ro",
    name: "Plain RO",
    short_description: "Nobody wrote words for Google.",
    images: [photo],
  });
  const worded = product(2, {
    slug: "worded-ro",
    name: "Worded RO",
    seo_title: "Words the owner chose for Google",
    seo_description: "A sentence the owner chose for Google.",
  });
  const hidden = product(3, { slug: "hidden-ro", name: "Hidden RO", is_published: false });
  const model = { ...tables.product_models[0], product_id: plain.id, price: "₹45,000", images: [modelPhoto] };

  try {
    await show({ products: [plain, worded, hidden], product_models: [model] });
    const sitemap = await (await request.get(`${CONNECTED}/sitemap.xml`)).text();
    const listed = addressesIn(sitemap).map(pathOf);
    expect(listed).toEqual(expect.arrayContaining(["/products/plain-ro", "/products/worded-ro"]));
    const entry = sitemap.split("<url>").find((part) => part.includes("/products/plain-ro<"));
    for (const part of ["<lastmod>2026-12-20", photo.src, modelPhoto.src]) expect(entry).toContain(part);

    const found = await read(page, `${CONNECTED}/products/plain-ro`);
    expect(found.title).toBe("Plain RO | Database Water Company");
    expect(found.canonical.map(pathOf)).toEqual(["/products/plain-ro"]);
    expect(found.meta).toMatchObject({
      description: plain.short_description,
      "og:image": expect.stringContaining(encodeURIComponent(photo.src)),
      "og:image:alt": photo.alt,
    });
    // One plain price makes it a product for Google, with everything that belongs to one.
    checkData("/products/plain-ro", found);
    const offers = partsOf(found.data).filter((part) => kindsOf(part).includes("Offer"));
    expect(offers).toEqual([expect.objectContaining({ price: 45000, priceCurrency: "INR" })]);

    const chosen = await read(page, `${CONNECTED}/products/worded-ro`);
    expect(chosen.title).toBe(worded.seo_title);
    expect(chosen.meta).toMatchObject({
      description: worded.seo_description,
      "og:title": worded.seo_title,
      "og:description": worded.seo_description,
    });

    expect((await request.get(`${CONNECTED}/products/hidden-ro`)).status()).toBe(404);
    for (const path of ["/", "/products", "/products/plain-ro", "/request-a-quote", "/sitemap.xml"]) {
      expect(await (await request.get(CONNECTED + path)).text(), path).not.toMatch(/hidden-ro|Hidden RO/);
    }
  } finally {
    await show("first");
  }
});
