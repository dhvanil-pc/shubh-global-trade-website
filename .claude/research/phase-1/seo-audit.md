# SEO audit: live website and new codebase (Phase 1)

Prepared 30 December 2026. Nothing was changed in the code, the content, the database or the live website.

Two things were audited:

1. **The live website**, https://www.shubhglobaltrade.com/ (a Lovable / Vite single-page app), read with Firecrawl on 29 December 2026.
2. **The new website in the repository**, `main` at commit `cce16e9` (28 Dec 2026): Next.js App Router, Supabase, admin panel at `/sgtadmin`. It is not live yet. Branch `sgt-growth-v1` was created from it for this research.

Measurements that could not be taken in this run, and why:

| Measurement | Status |
| --- | --- |
| Core Web Vitals / PageSpeed Insights | **Not measured.** The keyless PageSpeed API answered "quota exceeded" (HTTP 429) |
| Lighthouse, Playwright against the live site | **Not measured.** The shell of this run cannot reach shubhglobaltrade.com (network settings), as on 29 Dec |
| Google Search Console (coverage, queries, clicks) | **Not available.** Not connected |
| Field data (CrUX) | Not available |

No scores are invented for these. They belong in Phase 3, or in Phase 2 once Search Console is connected.

---

## 1. Summary

| Priority | Problem | Where |
| --- | --- | --- |
| **P0** | Every inner page of the live site answers HTTP 404 when opened directly, so Google can index only the homepage | Live hosting |
| **P0** | `/sitemap.xml` on the live site is a 404 | Live hosting |
| **P0** | The new build, which fixes both, is not live. Launch is the single biggest SEO step | Deployment |
| **P0** | Host mismatch: Google has indexed `https://www.shubhglobaltrade.com/`, the Maps listing links to `http://www.shubhglobaltrade.com/`, and the new build is set to `https://shubhglobaltrade.com` (no www) | `.env.example`, `src/config/site.ts`, `docs/DEPLOYMENT_CHECKLIST.md`, Google Business Profile |
| P1 | Live homepage has no H1, no canonical, a `keywords` tag, and its share image is Lovable's (`lovable.dev/opengraph-image-p98pqg.png`) | Live site (fixed in new build) |
| P1 | Product and service texts in the new build are short (80 to 110 words of description) | `src/content/catalog-seed.ts`, Supabase `products` and `services` |
| P1 | "Product Range" (capacity models) is empty, so no capacity keywords are covered | `src/content/catalog-seed.ts` (`models: []`), admin Models |
| P1 | No page for Ahmedabad or Gandhinagar on its own | `src/app/(site)` has no location route |
| P1 | Page H1s do not name the two cities | `src/content/home.ts`, `src/content/pages.ts` |
| P2 | LocalBusiness schema has no `geo` coordinates and lists only Facebook and Instagram in `sameAs` | `src/lib/seo/structured-data.ts` |
| P2 | No blog or guides section | No route |
| P2 | Product pages carry no FAQ of their own | `src/app/(site)/products/[slug]/page.tsx` |
| P3 | Old category address `/products?category=ro-water-purifier` (and any other old SPA routes not seen) not mapped | `next.config.ts` |

---

## 2. Live website (what Google sees today)

Evidence: Firecrawl scrapes of 29 Dec 2026.

| Check | Result |
| --- | --- |
| Homepage status | 200 on both `https://www.` and `https://` without www. No sign of a redirect between them in the scrape |
| Inner pages | `/about`, `/products`, `/services`, `/contact`, `/product/commercial-ro` answer **404** with the host's error page ("This Page Does Not Exist", image from `/htdocs_error/`). The app only works when a visitor starts on the homepage and clicks. Google gets the 404 |
| Indexed pages | One (`site:` search, Firecrawl, 29 Dec) |
| robots.txt | Allows everything for Googlebot, Bingbot, Twitterbot, Facebook and `*`. Names no sitemap |
| sitemap.xml | 404 |
| Title | "RO Water Purifier Services in Gandhinagar \| Shubh Global Trade" (only Gandhinagar, only home RO) |
| Description | "Professional RO water purifier installation, repair, AMC services, and water treatment solutions in Gandhinagar. 15+ years experience. Call +91 9898817740" |
| Canonical | None |
| H1 | **None.** The first heading is an H2 "RO & Water Treatment Solutions Across Gujarat" |
| Meta keywords | Present (ignored by Google; shows target words to competitors) |
| Share image | `https://lovable.dev/opengraph-image-p98pqg.png`, the builder's default, not the business |
| Structured data | One ItemList of 4 Services, `areaServed` Gandhinagar and Gujarat only (no Ahmedabad), provider with name and phone only |
| Images | 35 images, 9 with empty or no `alt` |
| Fonts | Three Google Font families (Manrope, Poppins, Open Sans) loaded from fonts.googleapis.com |
| Content | About 800 words on the homepage |

Business effect: every page about softeners, industrial RO, pressure pumps or AMC is invisible to Google. The homepage is the only page that can rank, and it is written for home RO in Gandhinagar.

---

## 3. New codebase: what is already right

These are strengths to keep during Phase 2. Do not rebuild them.

- **Metadata from one place:** `src/lib/seo/metadata.ts` builds title, description, canonical (from `src/config/routes.ts`), Open Graph and Twitter cards for every page. Products and services use their own `seoTitle` and `seoDescription` when set.
- **Admin-managed SEO:** `/sgtadmin/seo` (`src/app/sgtadmin/(panel)/seo/page.tsx`) edits page titles, descriptions, share images, and the Google and Bing verification codes.
- **Titles already target both cities** (`src/content/page-meta.ts` and `seoTitle` in `src/content/catalog-seed.ts`), for example "Industrial RO Plant Manufacturer in Ahmedabad & Gandhinagar".
- **Sitemap** (`src/app/sitemap.ts`): published products and services only, with images and real last-modified dates. **robots** (`src/app/robots.ts`) names the sitemap and does not reveal the admin address. The admin panel sends `X-Robots-Tag: noindex, nofollow` (`next.config.ts`).
- **Old addresses redirected:** `/product/:slug` with 308 to the new product (`src/app/product/[slug]/route.ts`, `LEGACY_PRODUCT_SLUGS` in `src/config/routes.ts`), `/testimonials` to `/projects`, `/products?category=water-softener` and `pressure-pump` (`next.config.ts`).
- **One H1 per page** (`page-header.tsx`, `item-opening.tsx`, `hero.tsx`).
- **Structured data, honest:** LocalBusiness and WebSite on the homepage and contact page, Service on each service, ItemList on overview pages, FAQPage on `/faqs`, BreadcrumbList on inner pages, Product only when a model has a real price (`src/lib/seo/structured-data.ts`). No self-written ratings.
- **Descriptive image alt text** in the seed content.
- **19 FAQs** that answer real buyer questions (capacity, TDS, reject water, softener vs RO, GeM).

---

## 4. New codebase: problems and fixes

### 4.1 P0: Choose one host before launch

- **Problem:** Google's only indexed page is `https://www.shubhglobaltrade.com/`. The Google Maps listing links to `http://www.shubhglobaltrade.com/`. The new build sets `NEXT_PUBLIC_SITE_URL="https://shubhglobaltrade.com"` (`.env.example`; default in `src/config/site.ts`), and `docs/DEPLOYMENT_CHECKLIST.md` line 5 says the address without www is the main one.
- **Why it matters:** if both hosts answer 200, Google sees two copies. Canonicals help, but a 301 from the other host is what moves the homepage's existing ranking.
- **Fix:** keep the plan (no www is fine), and make sure that at launch:
  1. `https://www.`, `http://www.` and `http://` all answer **301** to `https://shubhglobaltrade.com` with the same path (checklist step at line 77 already tests this: keep it).
  2. The Google Business Profile website field is changed to `https://shubhglobaltrade.com/`.
  3. Search Console has the Domain property (covers both hosts), and the new sitemap is submitted.
- **Effort:** low. **Owner task:** GBP website field.

### 4.2 P0: Redirects for every old address

- **Known old addresses** (from the live homepage links): `/`, `/about`, `/contact`, `/products`, `/services`, `/product/commercial-ro`, `/product/industrial-ro`, `/product/residential-ro`, `/product/water-softener`. All are covered by new routes or by `LEGACY_PRODUCT_SLUGS`.
- **Gap:** an unknown `/product/<slug>` answers **307** to `/products` (`src/app/product/[slug]/route.ts`). A 307 is temporary. For a slug that will never exist again, a 308 (permanent) to the closest product is better. Low risk, because the old inner pages were 404 and have no ranking to lose.
- **Gap:** only two old category values are mapped in `next.config.ts` (`water-softener`, `pressure-pump`). If the old site also used `?category=ro-water-purifier` or similar (not verified; the old JavaScript bundle was not read in this run), add them.
- **Effort:** low.

### 4.3 P1: H1s and intros that name the cities

| Page | Current H1 (file) | Suggested direction |
| --- | --- | --- |
| Home | "RO Plants and Water Softeners Across Gujarat" (`src/content/home.ts:7`) | Name both cities, e.g. "RO Plants and Water Softeners in Ahmedabad and Gandhinagar" |
| Products | "RO plants and water softeners by capacity" (`src/content/pages.ts:32`) | Add the cities or "in Gujarat", keep "by capacity" |
| Services | "RO and water softener services in Gujarat" (`src/content/pages.ts:40`) | "...in Ahmedabad and Gandhinagar" |
| About | "Water treatment in Gujarat since 2009" | Keep; add Sargasan, Gandhinagar in the first sentence (already in the description) |
| Product pages | Product name only, e.g. "Commercial RO Systems" (`item-opening.tsx`) | Keep the name; add the city phrase to the first line of the description |

Why: titles already carry the cities; H1s and the first paragraph are the next strongest signals. Effort: low (content only).

### 4.4 P1: Product and service pages are short

- **Evidence:** product descriptions are about 80 words (e.g. Commercial RO), service descriptions about 70 to 110 words (`src/content/catalog-seed.ts`). Ranking competitors use 900 to 1,400 words per product (Swati, GIECL) or long city-product pages (Aquatech Plus, about 5,600 words).
- **Fix:** add, per product, from owner-confirmed facts only: who it is for in Ahmedabad and Gandhinagar, how to choose a capacity, what the installation needs (space, power, raw water), what AMC covers, 4 to 6 product-specific FAQs, and links to the matching service and to 2 or 3 completed projects. Target about 400 to 700 useful words, not padding.
- **Where:** product and service records in Supabase (edited in the admin panel), mirrored in `src/content/catalog-seed.ts` as the saved copy.
- **Facts still needed** (also listed in `docs/questions-for-owner.md`): which AMC visits and parts are included; pump brands and sizes; capacities actually supplied.

### 4.5 P1: Capacity models ("Product Range") are empty

- **Evidence:** `models: []` in `src/content/catalog-seed.ts`. The admin panel and the product page already support models with capacity, price, photos, specifications and features (`src/types/catalog.ts`, `ProductModel`).
- **Search demand (India, monthly, DataForSEO):** 25 LPH RO plant 1,300; 50 LPH 1,600; 100 LPH 1,600; 250 LPH 1,300; 500 LPH 1,300; 1000 LPH 1,000; 2000 LPH 480; "1000 LPH RO plant price" 1,600; "500 LPH RO plant price" 1,000.
- **Fix:** add models for the capacities the business really supplies (the completed projects show 25, 50, 100 and 120 LPH units). A model with a plain rupee price also switches on Product schema automatically (`productData` in `src/lib/seo/structured-data.ts`). The owner asked not to show starting prices (source facts, 28 Dec), so models without prices are fine; they still add capacity text.
- **Effort:** low in code (none), medium for the owner (facts).

### 4.6 P1: No location pages

- **Evidence:** `src/app/(site)` has no location route. Competitors rank with city pages; Swati's two are 91% identical, which we should not copy.
- **Fix:** two pages, `/ahmedabad` and `/gandhinagar` (or `/areas/ahmedabad` and `/areas/gandhinagar`), each with genuinely different facts: areas visited (owner named Sargasan, Kudasan, Vavol in Gandhinagar and Bopal in Ahmedabad), local water problems the team sees (from the owner), projects in that city, clients in that city (Gandhinagar Police, Bapu Gujarat Knowledge Village are in Gandhinagar; confirm others), the shop's distance and route for the other city, and FAQs. Add them to the sitemap and the footer. See `local-seo-strategy.md`.
- **Effort:** medium.

### 4.7 P2: Structured data improvements

File: `src/lib/seo/structured-data.ts`.

- Add `geo` (latitude and longitude) to `localBusinessData`. The Maps listing sits at about 23.19199, 72.60443; `docs/source-facts.md` records 23.19206, 72.60184 for the contact page map. **Confirm one with the owner** before using it.
- Add the Google Business Profile, Justdial and IndiaMART addresses to `sameAs` once the listings are cleaned up and use the same name.
- `areaServed` is a list of strings; it can stay, or become `City` objects for Ahmedabad and Gandhinagar. Low gain; optional.
- Product-level FAQs: when product FAQs are added (4.4), emit FAQPage on those pages too. Google stopped showing FAQ results in May 2026 (comment in the file), but AI search tools still read them.

### 4.8 P2: Content sections missing

- No `/blog` or `/guides` route. Competitors have little useful content, so a small set of real guides (see `content-and-blog-strategy.md`) can rank for questions like "what is TDS" (22,200 a month in India) and "TDS level for drinking water" (14,800).
- Suggested route: `src/app/(site)/guides/[slug]/page.tsx`, content managed in Supabase like FAQs, with `Article` schema, author "Shubh Global Trade", date, and links to the matching product.

### 4.9 P2: Internal linking

- Product pages link to their service through `serviceId`. Add: each service to its products, each product to 2 or 3 projects and FAQs, guides to products, location pages to everything relevant, footer links to the two city pages.

### 4.10 P3: Smaller items

- `title` in `src/app/layout.tsx` is only the company name. Every public page sets its own, so this only shows on pages without metadata. Fine.
- Pages answer `Cache-Control: private, no-cache` (`next.config.ts`). Not an SEO problem; noted for Phase 3.
- The site is English only (`lang="en-IN"`). A Gujarati version is a P3 idea (section 6 of the content strategy), not a Phase 2 task.

---

## 5. Image SEO

- New build: alt texts describe the photo ("Commercial RO plant with two blue pressure vessels, filters and a pump on a steel frame"). Good. Add the city to alt text only where the photo really was taken there (for project photos, after the owner confirms).
- File names are descriptive (`commercial-ro-plant-steel-frame.webp`). Good.
- Sitemap includes images. Good.
- Live site: 9 of 35 images without alt text. Fixed by the launch.

## 6. Duplicate and missing content

- The new build has no duplicates found in the files read. Keep location pages distinct (section 4.6).
- Missing: pressure pump figures (no specifications at all), AMC inclusions, capacity models, an Ahmedabad page and a Gandhinagar page.
- Directory listings use the older name "Shubh Aqua Service" (Justdial, Pinkbazaar, Gharpedia) and IndiaMART uses `shubhaquaservice`; Google Maps now uses "Shubh Global Trade". See `local-seo-strategy.md`.

## 7. Migration risks (live site to new build)

| Risk | Level | Note |
| --- | --- | --- |
| Losing the homepage's current positions (#5 to #10 in some Gandhinagar searches) | Medium | Keep the homepage address, 301 the www host, keep "Gandhinagar" and "RO" in the new title. The new home title is "RO Plant & Water Softener Supplier in Gandhinagar, Ahmedabad": suitable |
| Old inner pages | Low | They are 404 today and have no rankings |
| Maps listing website field | Medium | Update to the new host after launch |
| Contact details | Low | Phone, email and address come from admin settings. Keep them identical to Google Maps (see local strategy) |
| Search Console | Medium | Verify the property before launch through SEO Settings > Website, so indexing can be watched from day one |

## 8. Google indexing readiness checklist (for launch day)

1. Host 301s tested (http, www, old product addresses).
2. `https://shubhglobaltrade.com/robots.txt` names the sitemap; `/sitemap.xml` lists all published pages.
3. Search Console: Domain property verified, sitemap submitted, URL Inspection on home, one product, one service.
4. Bing Webmaster Tools: same (code goes in SEO Settings > Website).
5. Google Business Profile website field updated.
6. Check after 7 and 28 days: pages indexed, queries, any 404s.

## 9. Sources

- Live site scrapes (Firecrawl), 29 Dec 2026: https://www.shubhglobaltrade.com/ , /robots.txt , /sitemap.xml , /product/commercial-ro , /products , /services , /contact , https://shubhglobaltrade.com/ , https://shubhglobaltrade.com/about
- Repository files named above, `main` at `cce16e9`.
- Search volumes: DataForSEO (Google Ads), India, pulled 29 Dec 2026.
