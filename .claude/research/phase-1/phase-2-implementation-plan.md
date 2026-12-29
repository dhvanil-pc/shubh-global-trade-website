# Phase 2 implementation plan: SEO implementation and content

Prepared 30 December 2026 from the Phase 1 research in this folder. Phase 2 has not started; it starts only when the owner asks.

Read with: `seo-audit.md` (problems and files), `keyword-research.csv` (keywords and target pages), `local-seo-strategy.md` (Maps and directories), `content-and-blog-strategy.md` (what to write), `competitor-research.md` (evidence).

Working branch: `sgt-growth-v1` (created from `main` at `cce16e9`). Do not merge into `main` or deploy without the owner's approval.

---

## 1. Scores out of 10

"Live" is https://www.shubhglobaltrade.com/ today. "New build" is the repository, not yet live. "Swati" is the competitor the owner named; "Best local" is the strongest competitor for that area.

| Area | Live | New build | Swati | Best local | Evidence |
| --- | --- | --- | --- | --- | --- |
| Technical SEO | 2 | 8 | 6 | 6 (GIECL) | Live: inner pages 404, no sitemap, no canonical, no H1. New: canonical, sitemap with images, redirects, noindex admin. Swati: sitemap, canonicals, but duplicate city pages and query-string URLs |
| On-page SEO | 3 | 7 | 7 | 7 (GIECL) | New titles name both cities; H1s do not. Swati: keyword titles and one H1 per product |
| Local SEO | 4 | 5 | 6 | 8 (Varudi in Gandhinagar, Ankit Sizing in Ahmedabad) | We: 4.5 from 56 reviews, 1 Maps category, #7 to #17 in Gandhinagar, absent in Ahmedabad. No city pages |
| Keyword targeting | 3 | 6 | 8 | 8 (Swati) | No capacity pages; no city pages; pumps without figures |
| Content quality | 3 | 5 | 6 | 6 | New build accurate but short (80 to 110 words per description). Swati 900 to 1,400 words per product |
| Product and service pages | 1 | 6 | 8 | 8 (Swati) | Live pages are 404. New: specs, features, uses; no models, no product FAQs |
| Website performance | not measured | not measured | not measured | not measured | PageSpeed quota exceeded; Lighthouse could not reach the sites. `docs/performance.md` reports 40 to 86 ms page clicks on the owner's computer (not a Core Web Vitals score) |
| Lead generation | 4 | 7 | 7 | 7 (Ankit Sizing) | New: quote form pre-filled by product and capacity, call, WhatsApp. Ankit Sizing has a capacity calculator |
| Customer trust | 5 | 6 | 7 | 7 | Clients and projects shown; ISO claim without certificate; 6 one-star reviews (2023/24) about after-sales |
| AI search readiness | 2 | 6 | 5 | 5 | New: clean schema, plain FAQs. Missing guides, geo, sameAs |
| **Overall SEO** | **3** | **6** | **7** | **7** | The new build is technically ahead of every competitor checked; content and Maps are behind |

## 2. Priorities

Effort: S = under half a day, M = 1 to 2 days, L = more than 2 days. "Owner" means the step needs the owner's facts or the owner's own account.

### P0: Critical (block all ranking growth)

| # | What to change | Why | Where | Benefit | Effort |
| --- | --- | --- | --- | --- | --- |
| P0-1 | Launch the new build (follow `docs/DEPLOYMENT_CHECKLIST.md`) | Live inner pages answer 404; Google has 1 page | Hosting, DNS | All product, service and FAQ pages become indexable | M (deployment is outside Phase 2's "no deploy" rule: needs the owner's go-ahead) |
| P0-2 | One host with 301s: `www`, `http://` and `http://www` to `https://shubhglobaltrade.com`, same path | Google indexed `https://www.`; Maps links `http://www.` | Host settings; `NEXT_PUBLIC_SITE_URL`; checklist line 77 | Keeps the homepage's current positions | S |
| P0-3 | Search Console Domain property and Bing, codes in SEO Settings > Website, submit `/sitemap.xml` | No indexing data today | Admin panel, Search Console (owner account) | Can see indexing, queries and errors | S (owner) |
| P0-4 | Update the Google Maps website field after launch | It points to `http://www.` | Google Business Profile (owner) | Maps visitors land on the right host | S (owner) |

### P1: High priority (Phase 2 core work)

| # | What to change | Why | Where | Benefit | Effort |
| --- | --- | --- | --- | --- | --- |
| P1-1 | City words in H1s and first paragraphs of Home, Products, Services | Titles name cities, H1s say "Gujarat" | `src/content/home.ts:7`, `src/content/pages.ts:32,40`, product descriptions | Stronger match for "... in Ahmedabad / Gandhinagar" | S |
| P1-2 | Add capacity models to Commercial RO, Industrial RO and Softener (Product Range) | Capacity searches 1,000 to 1,600 a month each; `models: []` | Admin > Models (Supabase); mirror in `src/content/catalog-seed.ts` | Pages rank for "100 LPH RO plant" style searches; quote form pre-fills capacity | S code, M owner facts |
| P1-3 | Longer product and service descriptions (400 to 700 useful words each) with product FAQs | 80 to 110 words now; competitors 900+ | Admin > Products / Services; seed file; product FAQ display in `src/app/(site)/products/[slug]/page.tsx` | Better ranking and conversion | M |
| P1-4 | Two city pages: `/ahmedabad` and `/gandhinagar` with distinct, true content | No city pages; competitors rank with them | New route in `src/app/(site)/`, add to `src/config/routes.ts`, `src/app/sitemap.ts`, footer navigation (`src/config/navigation.ts`), page SEO in `src/content/page-meta.ts` and the admin SEO list | City searches in both cities | M |
| P1-5 | Pressure pump product: brands, sizes, uses | Page has no figures; pump searches are large ("pressure pump for home" 12,100) | Admin > Products (pressure-pump) | Opens a whole product line to search | S code, owner facts |
| P1-6 | AMC page: what is included, how to book, renewal | After-sales was the theme of every 1-star review | Admin > Services (amc-contract) | Trust and AMC enquiries | S, owner facts |
| P1-7 | Google Business Profile: categories, services, areas, fixed address, photos, weekly posts | 1 category; address typo; PIN mismatch | GBP (owner) | Maps positions in Gandhinagar | S (owner) |
| P1-8 | Review routine: WhatsApp link after every job, reply within 2 days | 2.5 reviews a month vs about 9 for Varudi | Owner process | Maps positions, trust | S (owner) |

### P2: Medium priority

| # | What to change | Why | Where | Benefit | Effort |
| --- | --- | --- | --- | --- | --- |
| P2-1 | `geo` and `sameAs` in LocalBusiness schema | Missing; helps Maps and AI tools match the business | `src/lib/seo/structured-data.ts` (`localBusinessData`), settings for coordinates | Entity consistency | S (coordinates to confirm) |
| P2-2 | Directory clean-up: Justdial x2, IndiaMART, TradeIndia (city), Gharpedia, Likeme, Pinkbazaar | Old name, wrong city, duplicate listing | Owner accounts | NAP consistency | S to M (owner) |
| P2-3 | Guides section and first 6 guides | No content for question searches | New route `src/app/(site)/guides/[slug]`, admin content type, Article schema, sitemap | Question traffic, AI citations | M to L |
| P2-4 | Project case studies (area, problem, system, capacity) | Projects have captions only | Admin > Projects, `/projects` | Trust, capacity keywords | M (owner facts) |
| P2-5 | Internal links: services to products, products to projects and FAQs, city pages to all | Few cross-links now | Page components | Crawl and relevance | S |
| P2-6 | Permanent (308) redirect for unknown old `/product/<slug>`; map any other old category values | Uses 307 now | `src/app/product/[slug]/route.ts`, `next.config.ts` | Clean migration | S |
| P2-7 | Show GeM registration once the seller ID is shared | Owner stated it; no competitor shows it | About page, city pages, GBP | Institutional enquiries | S (owner) |

### P3: Future opportunities

- Capacity calculator for RO plants (Ankit Sizing has one) that ends in the quote form. Phase 4 (lead generation).
- Gujarati lines on city and contact pages; a Gujarati version later.
- Individual pages per capacity model, if model pages gain search traction.
- Bing Places and Apple Business Connect listings.
- Client case-study links from client websites, with permission.
- Track keyword positions monthly (Search Console first; a paid rank tracker only if the owner approves).

## 3. Phase 2 work order (ready to start)

Phase 2 can begin directly with these steps. Code steps are on `sgt-growth-v1`; owner steps are listed so they can run in parallel.

**Before writing content: collect owner facts** (one message to the owner, from `content-and-blog-strategy.md` section 2): capacities supplied, softener sizes, pump brands, AMC inclusions, areas visited in each city, clients that may be named per city, GeM seller ID, correct PIN code and address spelling, confirmed map coordinates, and whether the second Justdial address (Swagat Flamingo Road) is old.

**Step 1: Quick wins in code (S)**
1. H1 and intro changes (P1-1).
2. `geo` and `sameAs` (P2-1), behind settings so the owner can edit them.
3. 308 for unknown old product slugs (P2-6).
4. Internal links between services, products, projects and FAQs (P2-5).
Run `npm run check` and `npm run test:e2e` (CLAUDE.md).

**Step 2: City pages (M)**
1. Route, routes config, sitemap, navigation, page SEO entries (P1-4).
2. Content from owner facts; no shared paragraphs between the two pages beyond contact details.
3. FAQPage and BreadcrumbList on each.

**Step 3: Product and service content (M, depends on owner facts)**
1. Capacity models (P1-2).
2. Longer descriptions and product FAQs (P1-3), pressure pump details (P1-5), AMC details (P1-6).
3. Update `src/content/catalog-seed.ts` so the saved copy matches the database.

**Step 4: Guides foundation (M, optional in Phase 2)**
1. Guides route, admin editing, Article schema, sitemap.
2. First guides: capacity guide, hard water in bathrooms, pressure pump for home, RO problems, softener sizing, AMC explained.

**Owner track (parallel):** P0-3, P0-4 after launch, P1-7, P1-8, P2-2, P2-7.

**Not in Phase 2:** performance measurement and fixes (Phase 3), calculator and UI changes (Phase 4), deployment (only with the owner's go-ahead).

## 4. How to measure success

| Measure | Baseline (29 Dec 2026) | Check |
| --- | --- | --- |
| Pages indexed | 1 | Search Console, 2 and 6 weeks after launch |
| Google Maps reviews | 56 (4.5) | Monthly; target about 8 a month |
| Maps position, "RO plant Gandhinagar" | #13 | Monthly, same search |
| Maps position, "water softener Gandhinagar" | #7 | Monthly |
| Web position, "RO plant dealer in Gandhinagar" | #9 (homepage) | Monthly |
| Web position, "ro plant manufacturer in ahmedabad" | not in top 10 | Monthly |
| Enquiries from the website | not known | Admin > Enquiries, monthly |
| Calls and direction requests from Maps | not known | Google Business Profile insights (owner) |

## 5. Open questions for the owner

1. Correct PIN code: 382421 (website) or 382419 (Google Maps)?
2. Is the Justdial listing on Swagat Flamingo Road, TP-9 an old address?
3. Which RO plant and softener capacities do you supply, and which pump brands?
4. What does the AMC include?
5. Which Ahmedabad and Gandhinagar areas does the team visit regularly?
6. Which clients may we name on city pages and case studies?
7. GeM seller ID, to show "Available on GeM"?
8. Is "Shubh Aqua Service" the old name of the same business (for directory clean-up)?
