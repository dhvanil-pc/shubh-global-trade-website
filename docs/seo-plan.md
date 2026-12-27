# SEO plan

Researched 24 December 2026: 18 web searches, no page scrapes. Evidence is search results and their excerpts, not full pages. No search-volume or ranking tool was used. Titles, descriptions and h1s are in `src/content/page-meta.ts` and `src/content/catalog-seed.ts`.

## 1. Observed (seen in a source)

1. **Directories hold most local results.** Justdial, IndiaMART and TradeIndia dominate every local search we ran. Google Business Profile and directory accuracy therefore matter alongside the site.
2. **The site already appears** for "commercial RO plant in Gandhinagar" (position 5 of 10 in one search-tool result, not a rank check). Title shown: "Shubh Global Trade: RO Water Purifier Services in Gandhinagar". Source: https://www.shubhglobaltrade.com/
3. **The indexed address uses `www`.** `site:shubhglobaltrade.com` returned only `https://www.shubhglobaltrade.com/`; no inner page appeared.
4. **The old trading name has its own presence.** "Shubh Aqua Service" has two Justdial listings and a Gharpedia page; the Facebook page and website say "Shubh Global Trade" (sources in section 7).
5. **The published emails differ.** The website uses `info@shubhglobal.com`; the Facebook page excerpt shows `info@shubhglobaltrade.com`.
6. **Buyers' and sellers' wording:** "RO plant" for commercial and industrial; "RO service", "repair", "AMC", "filter replacement" for homes; "water softener plant" or "water softening plant"; "pressure booster pump" as often as "pressure pump". Capacity in LPH is in most plant listings.
7. **Titles competitors use:**
   - "Industrial RO System Manufacturers in Ahmedabad" (aquatechplus.com)
   - "Commercial RO Plant Manufacturer In Gandhinagar" (swatiwatertreatment.in)
   - "RO Service in Gandhinagar | Best Doorstep Pros" (fixnex.in)
   - "Pressure Pump In Ahmedabad, Gujarat At Best Price" (tradeindia.com)
8. **A gap in home-service platforms:** Urban Company's Ahmedabad FAQ says it does not service commercial ROs. https://www.urbancompany.com/ar/ahmedabad-ro-repair-daxini-society-maninagar
9. **Near-identical locality pages are common** (kps.co.in and Urban Company, one per area). We will not copy this.

## 2. Hypotheses (check in Search Console after 8 to 12 weeks)

- Service and AMC searches in Gandhinagar will bring enquiries sooner than "industrial RO plant Ahmedabad", where many manufacturers and directories compete.
- LPH ranges in titles will attract better-matched plant enquiries.
- "Manufacturer" searches will be hard to win. The business is not verified as a manufacturer, so never use that word.
- Combining "Ahmedabad" and "Gujarat" on real pages will be enough without city pages.

## 3. Keyword map

Sources are pages that appeared for the topic; they show wording, not volume.

| Page                                  | Primary                                 | Secondary                                                                                   | Intent                              | Source                                                                                         |
| ------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| `/`                                   | RO plant and water softener Gandhinagar | water treatment company Gandhinagar; Shubh Global Trade; Shubh Aqua Service                 | Find a local company                | https://www.swatiwater.com/gandhinagar/                                                        |
| `/products`                           | RO plants and water softeners           | RO plant capacity, LPH                                                                      | Compare the range                   | https://www.tradeindia.com/gandhinagar/ro-plant-city-193033.html                               |
| `/products/commercial-ro`             | commercial RO plant                     | 100 LPH, 250 LPH, 500 LPH RO plant; RO for restaurant, school, office                       | Choose and buy                      | https://www.justdial.com/Gandhinagar-Gujarat/Commercial-RO-Water-Treatment-Plants/nct-10533556 |
| `/products/industrial-ro`             | industrial RO plant Ahmedabad           | industrial reverse osmosis plant; 1000 LPH, 5000 LPH, 10000 LPH; Gujarat                    | Specify and buy                     | https://www.aquatechplus.com/ahmedabad/industrial-ro-system.html                               |
| `/products/water-softener`            | water softener plant Ahmedabad          | water softening plant; softener for boiler, bungalow, society                               | Choose and buy                      | https://www.justdial.com/Ahmedabad/Water-Softening-Plant-Dealers/nct-10890549                  |
| `/products/residential-ro`            | RO water purifier for home              | under sink RO; UTC RO; RO+UV+UF; TDS controller                                             | Choose and buy                      | https://waterpurifiergandhinagar.com/ro-water-purifier-in-sargasan/                            |
| `/services`                           | RO and water softener services          | installation, repair, AMC                                                                   | Find the right service              | https://www.onedios.com/ro-service-in-gandhinagar                                              |
| `/services/ro-water-purifier-service` | RO service in Gandhinagar               | RO repair, filter replacement, RO AMC, RO installation                                      | Book now                            | https://fixnex.in/ro-service/gandhinagar                                                       |
| `/services/industrial-commercial-ro`  | RO plant AMC Ahmedabad                  | RO plant maintenance, installation, repair                                                  | Get work done on a plant            | https://sites.google.com/view/nyasa-enterprise-industrial-ro/home                              |
| `/services/water-softener-service`    | water softener service Ahmedabad        | resin replacement, softener repair, hardness test                                           | Get work done                       | https://www.rocareindia.com/water-softener-service                                             |
| `/services/pressure-pump-service`     | pressure pump Gandhinagar, Ahmedabad    | pressure booster pump, home booster pump, pump repair                                       | Buy or repair (only page for pumps) | https://www.justdial.com/Ahmedabad/Pressure-Booster-Pump-Manufacturers/nct-11242530            |
| `/faqs`                               | RO plant and softener questions         | TDS level for RO, signs of hard water, RO reject water, RO running cost, low water pressure | Learn before buying                 | roservicenearme.in, trityenviro.com (guides)                                                   |
| `/projects`                           | completed RO projects                   | RO with water cooler, UTC RO                                                                | Check proof                         | site captions, `source-facts.md`                                                               |
| `/about`, `/contact`                  | brand name, Sargasan address            | Shubh Aqua Service                                                                          | Verify, call, visit                 | https://www.facebook.com/p/Shubh-Global-Trade-61583208881678/                                  |
| `/request-a-quote`, `/privacy`        | none                                    | none                                                                                        | Convert; legal                      | not applicable                                                                                 |

## 4. Keep product and service pages apart

- **Product page answers "which one do I need?"** Capacity, pressure, recovery, power, applications. Title and h1 name the equipment and LPH. Main button: Request a quote.
- **Service page answers "who will install, repair or maintain it?"** Survey, repair, resin, filters, AMC. Title and h1 name the work. Main button: Call or WhatsApp.
- No specification table on service pages. On product pages, limit repair and AMC to one sentence and a link.
- Do not use "RO plant" alone as an h1 on `/services/industrial-commercial-ro`; always add installation, maintenance or AMC.
- Pumps have only a service page, so it covers buying and repair.
- If Search Console later shows both pages for one query, sharpen the weaker page before considering a merge.

## 5. Redirect map

Use permanent redirects (`permanent: true` gives 308), one hop, to the preferred host. The site is set to `https://shubhglobaltrade.com` in `NEXT_PUBLIC_SITE_URL`. Search results currently show the `www` version, so at launch choose one host, redirect the other to it, and set the same address in the environment file (canonicals and the sitemap follow it).

| Old                                                             | New                                              | Type |
| --------------------------------------------------------------- | ------------------------------------------------ | ---- |
| `/`, `/about`, `/services`, `/products`, `/contact`             | same path                                        | none |
| `/product/commercial-ro`                                        | `/products/commercial-ro`                        | 308  |
| `/product/industrial-ro`                                        | `/products/industrial-ro`                        | 308  |
| `/product/water-softener`                                       | `/products/water-softener`                       | 308  |
| `/product/residential-ro`, `/product/domestic-ro`               | `/products/residential-ro`                       | 308  |
| any other `/product/...` address (handled in `src/app/product`) | `/products`                                      | 307  |
| `/products?category=water-softener`                             | `/products/water-softener`                       | 308  |
| `/products?category=pressure-pump`                              | `/services/pressure-pump-service`                | 308  |
| `/products?category=ro-water-purifier`                          | no redirect; canonical to `/products`            | none |
| `/testimonials`                                                 | normal 404 (placeholder content, no replacement) | 404  |

**Loop risk:** Next.js passes the query string on to the destination. Redirecting `/products?category=ro-water-purifier` to `/products` in `next.config.ts` would match itself again. For the other two, the leftover query is harmless because the canonical has none.

## 6. Schema, metadata and links

- **Home and contact:** `Organization` and `LocalBusiness` in one entry, with name, logo, url, telephone, email, address, geo, opening hours, areaServed (Gandhinagar, Ahmedabad, Gujarat) and sameAs. Use one `@id`. Include only what the page shows. Resolve the email first. Add `alternateName: "Shubh Aqua Service"` only if the client confirms it and the page says it.
- **Home:** also `WebSite`. **Products and services overview:** `ItemList`. **`/faqs`:** `FAQPage` (Google no longer shows it; it helps other readers only).
- **Service pages:** `Service` with provider pointing to the business `@id`, plus `BreadcrumbList`.
- **Product pages:** `BreadcrumbList`, and `Product` with an offer as soon as a model of the Product Range has one plain price ("₹45,000"). Google's product result needs a price, review or rating, so without one there is no `Product` entry.
- **Never add** AggregateRating, Review, prices, an ISO credential without the certificate, or "#1" in metadata.
- **Sitemap and robots:** list published public pages only, with the day of the last save and the photos, straight from the database; exclude drafts and the admin panel, which robots.txt does not name either (it answers "noindex, nofollow"). Drafts return 404. All text must be in the server HTML, since the old site only rendered in the browser.
- **Images:** describe the real photo in alt text, for example "Two blue water softener vessels at a completed installation".

Internal links:

- Commercial and industrial RO pages <-> `/services/industrial-commercial-ro` ("RO plant installation and AMC").
- Water softener page <-> `/services/water-softener-service` ("resin replacement").
- Residential RO page <-> `/services/ro-water-purifier-service` ("RO repair and filter change").
- Commercial <-> industrial: "Need more than 500 LPH?" and "Need less than 500 LPH?".
- Each project links to its matching product; every product and service links to `/request-a-quote`.

Questions to answer in visible page text (reworded from result titles and FAQs; we did not capture a live "People also ask" box):

- Commercial or industrial RO: which do I need? What LPH for my daily use? (https://www.rocareindia.com/blog/71/how-to-choose-the-right-ro-plant-capacity)
- Water softener or RO: which one, and is softened water for drinking? (https://springwellwatertech.com/blog/water-softener-vs-ro-plant-difference/)
- Is an AMC worth it, and what does it cover? (https://www.rocareindia.com/ro-purifier-service-gandhi-nagar)
- What are the signs that my RO needs service? (https://urbancompany.com/ahmedabad-ro-repair-vatva)

Get the client to confirm AMC coverage and visit frequency before writing those answers. The homepage has no FAQ schema.

## 7. After-launch checklist

1. **Before launch:** client confirms which email works, and which trading name goes on invoices and the shop board.
2. **Search Console:** verify the domain, submit `sitemap.xml`, inspect home plus the eight product and service pages, and test every redirect above.
3. **Google Business Profile:** the map place is named "Shubh Aqua Service". Use the real-world name on signage. If the business has rebranded, edit the existing profile to "Shubh Global Trade"; do not create a second one. Do not add keywords to the name. Match website, hours, phone and address to `/contact`.
4. **Justdial:** two listings exist with different call numbers. Ask the client whether both are theirs, then merge or correct: [listing 1](https://www.justdial.com/Gandhinagar-Gujarat/Shubh-Aqua-Service-Aatreya-Rd-Sargasan/9999PXX79-XX79-210922221426-Y8C7_BZDET), [listing 2](https://www.justdial.com/Gandhinagar-Gujarat/Shubh-Aqua-Service-Near-Shree-Hari-EurekaOpposite-Haridev-Aatreya-Sargasan/9999PXX79-XX79-210826111042-F1G6_BZDET). Also correct [Gharpedia](https://www.gharpedia.com/nearby-professional/shubh-aqua-service/), which shows shop 9 and hours of 9 to 7.
5. **Address spelling:** the site says "Shiv Sahjananad", Instagram "Shiv Sahjanand". Confirm one and use it everywhere.
6. **Reviews:** ask real customers for Google reviews. Do not copy the old testimonials.
7. **Weeks 8 to 12:** review queries by page, test the hypotheses in section 2, and look for product and service pages sharing a query.

## Homepage questions (added 24 December 2026)

Chosen from questions Indian customers ask. Search phrases are wording seen on pages, not volume data.

| Question                | Where it is asked                                            | Links to                            |
| ----------------------- | ------------------------------------------------------------ | ----------------------------------- |
| Softener or RO?         | Quora (home bore water, hardness 670); eurekaforbes.com blog | /products/water-softener            |
| What capacity (LPH)?    | roservicesinpune.com/faqs; roservicenearme.in                | /products                           |
| How much does it cost?  | unitechwater.co.in (industrial RO plant cost)                | /request-a-quote                    |
| Outside Gandhinagar?    | unitechwater.co.in; roservicesinpune.com/faqs                | /services                           |
| When to change filters? | rocarepoint.in; roservicesinpune.com/faqs                    | /services/ro-water-purifier-service |
| What is an AMC?         | rosaleandservices.com                                        | /services/industrial-commercial-ro  |
| Is there a warranty?    | rosaleandservices.com (Gandhinagar page)                     | /contact                            |

- No FAQPage markup on the homepage: Google stopped showing FAQ results for all sites on 7 May 2026.
- Enquiry links with `?item=` need no `nofollow` or robots rule: the form page's canonical is the clean address and the sitemap lists only that.
- At launch, pick one host (with or without `www`), redirect the other to it, and set `NEXT_PUBLIC_SITE_URL` to match. Search results showed the `www` host.

## Questions page (added 26 December 2026)

`/faqs` shows every question of the admin panel, the homepage the first seven. The ten new ones come from competitor guides and FAQ lists (roservicenearme.in, trityenviro.com, ethixwaterconditioner.com, waterpurifiergandhinagar.com). Figures come from our own published specifications, except the TDS limits, which are from the Indian standard IS 10500:2012 (acceptable 500 mg per litre, 2,000 only without another source).

Prices, visit times and "same day" are what competitors promise most. We do not, so a question about price explains what decides it.
