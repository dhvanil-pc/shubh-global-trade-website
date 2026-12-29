# Competitor research: Shubh Global Trade (Phase 1)

Prepared 30 December 2026 (run started 00:30 IST). Phase 1 only: research and strategy, no website changes.

Tools used: Firecrawl web search (Indian results, Ahmedabad and Gandhinagar locations), Firecrawl page scraping, Firecrawl Maps (Google Maps business search and public reviews), DataForSEO keyword volumes (Google Ads data, through Firecrawl). Not available in this run: Google Search Console, Google Keyword Planner, Google Trends, PageSpeed Insights (daily quota used up), Lighthouse and Playwright against live sites (the shell cannot reach them). Any figure not taken from one of these sources is marked "not verified".

Ranking positions below are snapshots from one search on 29 December 2026 (UTC). Google results change by device, place and day, so treat them as direction, not exact positions.

---

## 1. Where Shubh Global Trade stands today

| Check | What we found | Source |
| --- | --- | --- |
| Pages Google has indexed | Only the homepage. A `site:shubhglobaltrade.com` search returned one result | Firecrawl search, 29 Dec |
| Inner pages of the live site | `/about`, `/products`, `/services`, `/contact`, `/product/commercial-ro` and `/sitemap.xml` all answer **HTTP 404** ("This Page Does Not Exist") when opened directly | Firecrawl scrape, 29 Dec |
| Homepage rankings seen | #9 for "RO plant dealer in Gandhinagar", #5 for "commercial RO plant Gandhinagar", #10 for "water treatment company in Gandhinagar". Not in the top 10 for any Ahmedabad search we ran | Firecrawl search |
| Google Maps | Listing "Shubh Global Trade", 4.5 stars from 56 reviews, one category ("Water treatment plant"). Shown #13 for "RO plant Gandhinagar", #17 for "RO water purifier service Gandhinagar", #7 for "water softener Gandhinagar". Not shown in Ahmedabad searches | Firecrawl Maps |
| Directories | IndiaMART (as shubhaquaservice), TradeIndia (listed under Ahmedabad), Justdial (two "Shubh Aqua Service" listings in Sargasan, one with 80 reviews), Gharpedia, Likeme, Pinkbazaar | Firecrawl search |

The live website is a single-page app (built with Lovable). Only its homepage is reachable by Google, so every product and service page competes with nothing. The new Next.js website in the repository fixes this, but it is not live yet.

---

## 2. Competitor list (20 found)

Directories (Justdial, IndiaMART, TradeIndia, Sulekha) rank for almost every keyword. They are listed separately in section 5 as places to be listed, not as competitors.

| # | Business | Website | City / area | Main offer | Where we saw it |
| --- | --- | --- | --- | --- | --- |
| 1 | **Swati Water Purification** (named by the owner) | swatiwater.com, also swatiwatertreatment.in and swatiwaterpurification.com | Rakanpur, Kalol (Gandhinagar district), office on Science City Rd, Ahmedabad | Industrial and commercial RO, softeners, ETP, STP, UF, DM | #9 and #4 in Ahmedabad RO searches; Gandhinagar softener searches; Maps (4.9 from 89 and 4.7 from 70 reviews on two listings) |
| 2 | GIECL (Gujarat Ion Exchange & Chemicals) | giecl.com | Sarkhej-Gandhinagar Highway, Ahmedabad | RO plants, mineral water plants, softeners | #2 "RO plant dealer in Ahmedabad"; Maps 5.0 (6) |
| 3 | Raindrops Water Technologies | roplant.net | Vatva GIDC, Ahmedabad | RO plants, softeners | #3 Ahmedabad RO searches; Maps 4.2 (40) |
| 4 | Shree Aditya / Industrial RO Plants | industrialroplants.co.in | Naroda GIDC, Ahmedabad | Industrial RO, wastewater | #4 and #6 Ahmedabad RO searches |
| 5 | Aqua N Water Solution | aquanwater.com | Gandhinagar | Commercial RO, filtration, pharma RO | #3 "RO plant dealer in Gandhinagar", #2 "water treatment company in Gandhinagar" |
| 6 | Acuapuro Water | acuapuro.com | Ahmedabad | Water treatment and mineral water plants | #1 "water treatment company in Ahmedabad" |
| 7 | Aquatech Plus (FIDEM) | aquatechplus.com | City pages incl. Gandhinagar | Water softeners | #3 "water softener Gandhinagar" |
| 8 | Varun Watertek | varunwatertek.com | Vatva GIDC, Ahmedabad | RO plants, softeners | Maps 4.9 (437), top 3 for Ahmedabad RO plant searches |
| 9 | Ankit Sizing Pvt Ltd | ankitsizing.com | Viratnagar, Ahmedabad | Industrial RO, softeners, ETP, STP | Maps #1 "RO plant manufacturer Ahmedabad", 5.0 (168) |
| 10 | Varudi RO Water Solution | varudirowatersolution.siteco.in | Sargasan, Gandhinagar (near us) | RO purifier sales and service | Maps #1 to #3 in all Gandhinagar searches, 5.0 (109) |
| 11 | Advanced Purifiers RO sales and service | (no website) | Kudasan, Gandhinagar | RO sales and service | Maps top 3 in Gandhinagar, 4.9 (531) |
| 12 | Anjali Water Care | adityawatercare.in (did not load) | Kudasan, Gandhinagar | RO sales and service | Maps 4.9 (589) |
| 13 | The Water Shop | (no website) | Sargasan, Gandhinagar | RO sales and service | Maps 5.0 (262) |
| 14 | ROYAL RO Sales and Services | grexa.site page | Sector 28, Gandhinagar | RO sales and service | Maps 4.1 (1,410) |
| 15 | Jay Joganiya RO | jayjoganiyaro.com | Gandhinagar | RO service | #6 "RO repair service Gandhinagar" |
| 16 | Vallabh RO Care | vallabhrocare.in | Ahmedabad and Gandhinagar | RO service, AMC | #3 "RO service Ahmedabad AMC" |
| 17 | Quality RO Water Purifier Systems | qualitywatersystems.in | Vastrapur, Ahmedabad | RO service and sales | Maps 4.9 (258) |
| 18 | Grabber Water | grabberwater.com | Ahmedabad, Gandhinagar location page | Softeners, Grundfos booster pumps | #8 "water softener Gandhinagar" |
| 19 | Indian Ion Exchange & Chemicals | indianionexchange.in / .com | Naroda GIDC, Ahmedabad | Softening and RO plants | #5 "water softener Ahmedabad"; Maps 4.6 (144) |
| 20 | RO Care India / Doctor Fresh (national lead sites) | rocareindia.com, doctorfresh.in | City pages for both cities | RO service, softeners | Top 5 in RO service and softener searches for both cities |

Also seen: Nanshe RO (Maps 4.8 from 449, site refused our crawler), Shree Madhuram Water Care, Shreeji RO (Maps 5.0 from 869), Ganesh Enterprise (softeners, 4.9 from 1,370), Lotus International (pressure pumps, Ahmedabad), Scale-o, Softflow and The Riversoft (salt-free softener brands with Ahmedabad pages).

---

## 3. The strongest 10, in detail

Each row was read with Firecrawl on 29 December 2026. "Words" is the visible text on the page (approximate).

### 3.1 Swati Water Purification (swatiwater.com): the competitor the owner named

**Why it matters:** It ranks in Ahmedabad's top 10 for "RO plant dealer" and "industrial RO plant manufacturer" (260 searches a month in India for the second, the best-volume city keyword we found) and appears in Gandhinagar searches through its city page and its second website.

| Area | What Swati does | Compared with us |
| --- | --- | --- |
| Structure | ASP.NET site. 16 product pages (`industrial-ro-plant.aspx?pid=1` and so on), 18 city pages (`/ahmedabad/`, `/gandhinagar/`, Pune, Indore...), products, clients, gallery, certificates, 2 blog posts. Sitemap with about 48 addresses | Live site: 1 indexable page. New build: 5 products, 5 services, about, projects, FAQs, contact, quote, all with clean addresses. We have no city pages and no blog |
| Titles | "Industrial RO Plant \| RO Plant Manufacturer in Ahmedabad,Gujarat,India" (home); "Commercial RO Plant Manufacturer in Ahmedabad"; "Industrial RO Plant, Water Softner, ETP & STP Plant in gandhinagar" | New build titles already name both cities ("Commercial RO Plant 50-500 LPH, Gandhinagar & Ahmedabad"). Swati's are stronger on the word "manufacturer" |
| Descriptions | Keyword lists ("Manufacturers of Industrial RO Plant, Commercial RO Plant, Domestic Water Softener...") | Ours are written for people and include capacities |
| Headings | One clear H1 per product page ("Commercial RO Plant"). Home page has four H1s | Live homepage has no H1 at all. New build has one H1 per page |
| Product content | 900 to 1,400 words per product page; capacity list in litres per day (100-150, 250-350, 500/700, 1,200-1,500, 2,000-3,000 L/day) and in LPH (up to 100,000 LPH); FAQ block on each product page | New build: about 80 to 110 words of description per product plus specification table, features and applications. No capacity-by-capacity models yet (the "Product Range" list is empty) |
| Local SEO | City pages for Ahmedabad and Gandhinagar, but the two are **91% the same text** with the city name swapped. Address is Rakanpur, Kalol, Gandhinagar district; second listing on Science City Rd, Ahmedabad | We have a real shop in Sargasan, Gandhinagar. No city pages yet |
| Schema | LocalBusiness, Product, FAQPage, BreadcrumbList, and an AggregateRating of 4.5 from 350 reviews written by the site itself | New build: LocalBusiness, Service, FAQPage, BreadcrumbList, ItemList, WebSite. No self-written ratings (correct: Google does not show self-written ratings for a business about itself) |
| Blog | 2 posts on swatiwater.com ("Top 10 Industrial RO Plant Manufacturers in India", "Effluent Treatment Plants"). The second site, swatiwatertreatment.in, posts many short pages such as "200 LPH Commercial RO Plant Manufacturer In Gandhinagar" and "Water Softening Systems In Gandhinagar", which also rank | We have no blog |
| Trust | Client logos, certificate page, gallery, YouTube channel, Pinterest | We have 9 named clients, completed project photos, 15+ years claim, ISO claim (no certificate shown) |
| Enquiry flow | Phone and WhatsApp in the header, "Inquire Now" form on product pages, "get a quote" link, animated call button | New build: quote form that fills in the product and capacity, call and WhatsApp buttons |
| Weak points | Duplicate city pages, keyword-stuffed descriptions, two extra domains splitting authority, spelling mistakes ("Softner", "Find Yur Filter"), self-written review schema | Our new build is cleaner and more honest. Our gap is volume of useful content |

### 3.2 GIECL (giecl.com)

- Ranks #2 for "RO plant dealer in Ahmedabad" with `/commercial-ro-plant.html` (about 1,000 words). Homepage about 3,100 words with H2s "Water Treatment Plant Manufacturers in Ahmedabad" and "Wastewater Treatment Plant Manufacturers in Ahmedabad".
- Schema: ManufacturingBusiness, Product with AggregateOffer and self-written ratings.
- Strong on: long product pages, city phrase in H2s, ISO mention, blog section.
- Weak on: Maps (6 reviews), two H1s on product pages.

### 3.3 Raindrops Water Technologies (roplant.net)

- Exact-match domain for "RO plant". #3 for "RO plant dealer in Ahmedabad". Homepage has only about 470 words and **no H1**.
- Maps listing 4.2 (40), Vatva GIDC.
- Lesson: the domain and a long history carry it. Content is thin, so it can be overtaken on capacity and service pages.

### 3.4 Aqua N Water Solution (aquanwater.com): main Gandhinagar manufacturer site

- #3 for "RO plant dealer in Gandhinagar", #2 for "water treatment company in Gandhinagar". Title: "Exporter & Manufacturer of Commercial Reverse Osmosis Plant from Gandhinagar".
- About 2,200 words on the homepage, an H2 per product (12 products), LocalBusiness and AggregateRating schema (IndiaMART-style site).
- Lesson: "from Gandhinagar" in the title and many product sections is enough to rank in Gandhinagar, where competition is thinner than in Ahmedabad.

### 3.5 Acuapuro Water (acuapuro.com)

- #1 for "water treatment company in Ahmedabad" (70 searches a month in India).
- Very long homepage (about 9,800 words), FAQ schema, many machine products (PET blow moulding, filling machines) beyond water treatment.
- Lesson: one long, well-structured page with FAQs wins the broad "company in Ahmedabad" search. Not worth copying the length; worth copying the clear city phrase in H1 and the FAQ block.

### 3.6 Aquatech Plus (aquatechplus.com/gandhinagar/water-softener.html)

- #3 for "water softener Gandhinagar". A city-plus-product page of about 5,600 words, with FAQ, warranty, certificates and client logos, phone number in the description.
- Lesson: a product page per city works for softeners. Our honest version: one strong softener page that names both cities, plus a Gandhinagar section with real local facts (water hardness, areas served) rather than 18 copies.

### 3.7 Varun Watertek and Ankit Sizing (Maps leaders for Ahmedabad RO plants)

- Varun Watertek: Maps 4.9 from **437** reviews, Vatva GIDC. Website has no title keywords ("Home - Varun Watertek Ahmedabad"), no description, no canonical, no schema. It wins on reviews and Maps, not on its website.
- Ankit Sizing: Maps #1 for "RO plant manufacturer Ahmedabad", 5.0 from 168 reviews. Website about 2,300 words with a **capacity calculator** ("Choose Your Plant Type & Calculate Capacity") and a wastewater estimator. No schema.
- Lesson: in Ahmedabad, Google Maps is decided by reviews, category and distance. A capacity helper is a strong enquiry tool that no Gandhinagar competitor has.

### 3.8 Varudi RO Water Solution (Sargasan, Gandhinagar): closest local rival

- Shop in Pramukh Elysium, Sargasan, about 0.5 km from our shop (straight line, Maps coordinates). Maps **#1 to #3** in every Gandhinagar search we ran, 5.0 from 109 reviews.
- Review speed: 60 reviews between June and December 2026, about 9 a month, with a 93% owner reply rate (Firecrawl Maps rating trend).
- Categories on Maps: Water purification company, Appliance repair service, Repair service, Water Filter Supplier, Water works equipment supplier (5 categories; we have 1).
- Website: a free one-page site (siteco.in) of about 1,200 words with LocalBusiness schema and service headings (installation, repair, filter replacement, pump repair).
- Lesson: our Maps gap in Gandhinagar is reviews per month and categories, not distance.

### 3.9 RO service sites: Vallabh RO Care, Jay Joganiya RO, Quality RO

- Vallabh RO Care: title "RO Service & Repair in Ahmedabad & Gandhinagar"; sections for "We Service All Brands", "Common RO Repair Issues", "RO AMC Plans", FAQ. #3 for "RO service Ahmedabad AMC".
- Jay Joganiya RO: a short (about 200 words) page `/ro-service-in-gandhinagar.html` that names Randesan, Kudasan, Sargasan, Adalaj and Kalol in its description, with LocalBusiness and Service schema. Ranks #6 for "RO repair service Gandhinagar".
- Quality RO (Vastrapur): Maps 4.9 (258); site shows a GST number, brands of purifiers and under-sink RO.
- Lesson: a focused "RO service in [city]" page that names real areas, brands repaired and common faults ranks even when short. Our new `/services/ro-water-purifier-service` page has the right ingredients (Kent, Aquaguard, Livpure, Sargasan, Kudasan, Vavol, Bopal) but is under 150 words.

### 3.10 National lead sites: RO Care India and Doctor Fresh

- City pages for each city (`/water-softener-gandhinagar`, `/ro-service-ahmedabad`), 4,000+ words, phone number in the title, FAQ schema. They rank top 5 in both cities.
- They are call-centre brands, not local shops. They are beatable on Maps, where they have no local listing, and on trust (real address, real projects).

---

## 4. Comparison table: us against the strongest five

Scores are out of 10 and based on the evidence above. "Our new build" is the repository on branch `main` (commit cce16e9), not yet live.

| Area | Our live site | Our new build | Swati | GIECL | Aqua N Water | Varudi | Varun Watertek |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Indexable pages | 1 | 16 + sitemap | about 48 | many | many | 1 | several |
| One clear H1 | No H1 | Yes | Yes (products) | Two | Yes | Yes | Yes |
| City words in titles | Gandhinagar only | Both cities | Ahmedabad (+ city pages) | Ahmedabad | Gandhinagar | Gandhinagar | Ahmedabad (weak) |
| Product depth | none indexable | 80 to 110 words + specs | 900 to 1,400 words + FAQ | about 1,000 words | short sections | n/a | short |
| Capacity pages or lists | No | Ranges only | Yes, many | Some | Some | No | Some |
| Blog / guides | No | No | 2 + many on 2nd site | Yes | No | No | No |
| FAQ | No | 19 questions, FAQ schema | On every product | No | No | Yes | No |
| Google Maps rating | 4.5 (56) | same | 4.9 (89) and 4.7 (70) | 5.0 (6) | n/a | 5.0 (109) | 4.9 (437) |
| Maps categories | 1 | same | 1+ | n/a | n/a | 5 | 2 |
| Enquiry tools | Call, WhatsApp | Quote form with product and capacity, call, WhatsApp | Form, call, WhatsApp | Form, WhatsApp | Form | Call | Form |

## 5. What competitors do better

1. **Every product and service page is reachable by Google.** Ours are not (live site), which alone explains why we rank only with the homepage.
2. **Capacity coverage.** Swati, GIECL and Aqua N Water list capacities (100, 250, 500, 1,000, 2,000 LPH and up). Capacity searches are large across India: "100 LPH RO plant" 1,600 a month, "1000 LPH RO plant price" 1,600, "500 LPH RO plant price" 1,000 (DataForSEO). We publish ranges only.
3. **Google Maps reviews and categories.** Gandhinagar leaders have 109 to 589 reviews and several categories. We have 56 reviews and one category.
4. **City pages.** Swati, Aquatech Plus, RO Care India and Grabber have a page per city. Most are copies, which is a risk for them; one good page per city is an opening for us.
5. **FAQs on product pages** (Swati, Aquatech Plus, RO Care India).
6. **Second websites and content farms** (Swati's swatiwatertreatment.in posts). Not something to copy.

## 6. Where we are stronger

1. **A real shop in Sargasan, Gandhinagar**, with Maps coordinates, hours and two phone numbers. Many service competitors have no website or a free one-page site.
2. **Honest, structured content in the new build:** one H1, canonical addresses, breadcrumbs, LocalBusiness, Service and FAQ schema, admin-managed SEO titles, image sitemap. This is technically ahead of every competitor we checked.
3. **Both product and service sides:** sales, installation, AMC, repair of other brands, pressure pumps, and industrial plants. Few competitors cover homes and industry together.
4. **Named clients** (Gandhinagar Police, Gujarat Samachar, JK Hospital, RWorld Cinemas, Bapu Gujarat Knowledge Village) and photos of completed jobs.
5. **GeM registration** (stated by the owner): no competitor we read shows it. It matters for schools, hospitals and government offices in Gandhinagar.
6. **Review replies:** 84% of our 56 reviews have an owner reply.

## 7. Opportunities we are missing

| Opportunity | Evidence | Effort |
| --- | --- | --- |
| Launch the new build so inner pages can be indexed | Live inner pages answer 404; only the homepage is indexed | Medium (deployment) |
| Capacity models in "Product Range" for RO plants and softeners | Product Range list is empty; capacity searches 1,000 to 1,600 a month in India | Low in code, needs owner facts |
| One genuine page per city (Ahmedabad, Gandhinagar) | Competitors' city pages rank; ours do not exist | Medium |
| Pressure pump content | "Pressure pump for home" 12,100 and "pressure booster pump" 3,600 a month in India; only national brands and Justdial rank locally; our pump product has no figures | Low to medium |
| RO service for other brands | Kent, Aquaguard and Livpure service searches exist in both cities (10 to 20 a month each, DataForSEO); our service page is short | Low |
| Maps: more categories, review requests, photos, posts | Varudi: 5 categories, about 9 reviews a month | Low (owner task) |
| Directory clean-up and links | Two Justdial listings under the old name; TradeIndia lists us in Ahmedabad; IndiaMART under shubhaquaservice | Low (owner task) |
| GeM and institutional buyers | Owner says the business is GeM registered; no competitor shows it | Low, once a seller ID is given |
| Gujarati and Hindi questions | Small but real Hindi volumes ("आरओ प्लांट" 210, "वाटर सॉफ्टनर" 110, "पानी साफ करने की मशीन" 110 a month); no local competitor writes in Gujarati | Medium, later |

## 8. Backlink and listing opportunities

No backlink tool data was pulled in this run (to keep cost down); these are listings we saw or that fit the business. Each should carry the same name, address and phone (see `local-seo-strategy.md`).

- Justdial: merge or correct the two "Shubh Aqua Service" listings; add the website link.
- IndiaMART (indiamart.com/shubhaquaservice): add website link, same name as Google.
- TradeIndia: correct the city to Gandhinagar.
- Sulekha, Gharpedia, Likeme, Pinkbazaar, idbf.in Gandhinagar directory: check and correct details.
- GeM seller profile (gem.gov.in), once the owner shares the seller ID.
- Clients and partners: a "water system by Shubh Global Trade" mention or link from a client's site, only with their permission.
- Local news (Gujarat Samachar is a client) and Gandhinagar or Ahmedabad business associations: not verified which accept members or links.

## 9. Sources

- https://www.swatiwater.com/ , /commercial-ro-plant.aspx?pid=2 , /industrial-ro-plant.aspx?pid=1 , /industrial-water-softener-plant.aspx?pid=4 , /gandhinagar/ , /ahmedabad/ , /blogs.aspx , /contact.aspx , /sitemap.xml
- https://www.swatiwatertreatment.in/
- https://giecl.com/ , https://giecl.com/commercial-ro-plant.html
- https://www.roplant.net/
- https://www.aquanwater.com/
- https://www.acuapuro.com/
- https://www.aquatechplus.com/gandhinagar/water-softener.html
- http://www.varunwatertek.com/
- https://ankitsizing.com/
- https://varudirowatersolution.siteco.in/
- https://jayjoganiyaro.com/ro-service-in-gandhinagar.html
- https://www.vallabhrocare.in/
- https://www.qualitywatersystems.in/
- https://www.grabberwater.com/locations/gandhinagar/
- https://industrialroplants.co.in/
- https://www.rocareindia.com/water-softener-gandhinagar
- https://www.shubhglobaltrade.com/ and inner pages (404)
- Google Maps data through Firecrawl Maps: searches "RO plant Gandhinagar", "RO water purifier service Gandhinagar", "water softener Gandhinagar", "RO plant manufacturer Ahmedabad", "RO service Ahmedabad", "water softener Ahmedabad", 29 Dec 2026
- Search volumes: DataForSEO Google Ads search volume, India, last 12 months, pulled 29 Dec 2026 (see `keyword-research.csv`)
