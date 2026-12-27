# Website audit: before and after

26 December 2026. All pages were measured on a production build with the live content, on the owner's computer. "Before" is the site as it was this morning, "after" is this version. Nobody can promise a place in Google, and no search volumes are given because we had no tool that measures them.

## Scores

| What                                        | Before              | After              | How it was measured                                                                   |
| ------------------------------------------- | ------------------- | ------------------ | ------------------------------------------------------------------------------------- |
| SEO, Lighthouse                             | 100                 | 100                | 5 pages, phone and computer. It checks basics only                                    |
| SEO, our checklist                          | 10 of 19            | 17 of 19           | The list below                                                                        |
| Accessibility, Lighthouse                   | 100                 | 100                | The same 5 pages                                                                      |
| Accessibility, stricter tool (axe)          | 11 pages with fault | 0 pages with fault | 13 pages before, 14 after, plus the 404 page, phone and computer                      |
| Mobile: pages with links too small to press | 2                   | 0                  | 320 and 390 pixels wide, limit 44 pixels                                              |
| Mobile: sideways scroll                     | none                | none               | 320, 390, 768, 1024, 1366 and 1920 pixels                                             |
| Mobile score, our judgement                 | 9 of 10             | 9.5 of 10          | Small project photos keep it from 10                                                  |
| UI/UX score, our judgement                  | 8.5 of 10           | 9 of 10            | Design was already agreed. Repeated and small pictures hold it back (`image-plan.md`) |

The two points still open on the SEO checklist need the owner: one preferred address (with or without `www`), and a price for at least one model.

## Speed (Lighthouse, production build)

| Page          | Phone, before | Phone, after | Computer, before and after | Main picture shown, phone (before, after) |
| ------------- | ------------- | ------------ | -------------------------- | ----------------------------------------- |
| Homepage      | 99            | 96 to 98     | 100, 100                   | 1.9 s, 2.0 s                              |
| Products      | 99            | 100          | 100, 100                   | 0.9 s, 0.9 s                              |
| Commercial RO | 98            | 98           | 100, 100                   | 1.5 s, 1.5 s                              |
| RO service    | 100           | 99           | 100, 100                   | 1.3 s, 1.2 s                              |
| Contact       | 100           | 97 to 99     | 100, 100                   | 0.9 s, 0.9 to 1.0 s                       |

Nothing moves while a page loads (CLS 0 everywhere). The first visit is **not faster than before**: it was already fast, and the pages load the same amount of scripts and pictures. The home and contact pages were measured four times after the change and once before, so one to three points up or down is chance on this computer. What did change is the Back button (below). Google's own measurements from real visitors come only after some weeks online.

## The SEO checklist

| Point                                                    | Before | After |
| -------------------------------------------------------- | ------ | ----- |
| One h1 on every page                                     | yes    | yes   |
| Headings in order, no level skipped                      | yes    | yes   |
| Every title and description different                    | yes    | yes   |
| Canonical address correct on every page                  | yes    | yes   |
| Every picture has an alt text                            | yes    | yes   |
| No broken links                                          | yes    | yes   |
| Old addresses redirect permanently                       | yes    | yes   |
| Unknown addresses answer 404 and are not indexed         | yes    | yes   |
| Admin panel absent from sitemap, robots.txt and all code | yes    | yes   |
| All public pages in the sitemap                          | yes    | yes   |
| Sitemap with dates and pictures                          | no     | yes   |
| Products and services shared with their own photo        | no     | yes   |
| Company and website described for search engines         | no     | yes   |
| Overview pages describe their list                       | no     | yes   |
| Home and Products titles aim at different searches       | no     | yes   |
| Place names in the two RO titles that customers search   | no     | yes   |
| A page that answers customers' questions                 | no     | yes   |
| One preferred address, `www` redirected                  | no     | no    |
| Product results with a price                             | no     | no    |

## What was found and fixed

**SEO**

- New page `/faqs` with 17 questions. Ten are new: TDS level, signs of hard water, softened water for drinking, commercial or industrial RO, reject water, running cost, what the site needs, water test, low pressure, GeM. All of them can be changed in the admin panel under FAQs. The homepage shows the first seven.
- Better titles for Home, Products, Commercial RO, Residential RO and Pressure Pump. No address was changed.
- Structured data: Organization, LocalBusiness and WebSite on the homepage, lists on Products and Services, a photo for each Service, FAQPage on `/faqs`, breadcrumbs everywhere. There is no rating, review or certificate in it, because none can be shown.
- `Product` data appears by itself when a model of the Product Range gets one plain price. Google calls a product without a price invalid.
- `FAQPage` data will not change how Google shows the page: it stopped showing such results in May 2026. Other search engines and AI assistants may still read it.
- Sharing a product or service on WhatsApp or Facebook shows its own photo.
- The sitemap takes dates and photos from the database. A new product, service or project is in it at once, with its own search texts and share picture.
- Each product page links to our finished jobs with that product. The 1,500 litre softener job was not linked to Water Softening Plants; it is now.

**Texts**

- Rewritten: descriptions of all four products and all four services. They now say when a customer needs the thing, in the words customers use (booster pump, scale in the geyser, society, resin). Every claim is one we already published, or plain knowledge about water.
- The softener service had no list of places it suits. It has one now.
- The old texts are kept in `previous-texts-2026-12-26.json`.

**Phones and accessibility**

- The Call and WhatsApp bar is now announced correctly to screen readers (it was a fault on 11 pages).
- Product and service names on the overview pages were 29 pixels high to press; now at least 44.
- The label on the main photo was slightly under 14 pixels on the smallest phones. Fixed.

**Speed**

- The browser may now keep a page in memory, so the Back button can show it at once. Before, this was blocked on all 5 measured pages; now on none. The admin panel is still never kept.
- Pictures come in one more size. This saves only a little (homepage on a computer: 807 to 798 KB).
- Database: public pages read one saved answer that is renewed after every save in the admin panel, so there was nothing to improve.
- WebP stays the format. AVIF would be a little smaller, but the server needs much longer to make each picture the first time.

## Tests

- Unit 15 of 15, public pages and forms 35 of 35, security 6 of 6, admin panel 23 of 24 in the full run. Two tests are skipped on purpose (the size finder is off the site).
- The one admin test that failed (saving a model) was still loading after 5 seconds while other checks kept the computer busy. Run by itself it passed 4 times out of 4.
- Enquiry forms were tested with stand-ins for the database and email. **Please send one real test enquiry after the site is online.**

## Competitors

Eight pages were read and six searches made.

| Who                                 | What they do                                                      | What we take from it                                             |
| ----------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| swatiwater.com (Gandhinagar page)   | A heading for each product with "in Gandhinagar"                  | Places in titles, but no repeated headings                       |
| neer-roplant.com (South Bopal page) | Short pages for one area                                          | We do not copy these; many near-equal pages can hurt a site      |
| ethixwaterconditioner.com           | A deep guide: white stains, geyser scale, pipes                   | The same problems, in short, in our softener texts and questions |
| trityenviro.com                     | A guide to sizes with an example                                  | We already have a size table on each product page                |
| waterpurifiergandhinagar.com        | AMC page with a price and the signs that a purifier needs service | The signs, without a price                                       |
| roservicenearme.in                  | 16 questions, prices, "same day"                                  | A questions page, without promises                               |
| ngwater.in                          | Thin page about booster pumps                                     | A chance for our pump page                                       |
| giecl.com                           | Ratings and prices in the code that look made up                  | Nothing. Google can punish this                                  |
| Justdial, IndiaMART, TradeIndia     | Hold most first places for local searches                         | Our own listings there must be right                             |

## Keywords and pages

One main subject for each page, so that our pages do not compete with each other. The full map with sources is in `seo-plan.md`.

| Page                                  | Main subject                                 | Also                                    |
| ------------------------------------- | -------------------------------------------- | --------------------------------------- |
| `/`                                   | RO plants and water softeners in Gandhinagar | Ahmedabad, water treatment company      |
| `/products`                           | RO plant and water softener range by LPH     | capacity, litres per hour               |
| `/products/commercial-ro`             | commercial RO plant, 50 to 500 LPH           | restaurant, hotel, school, office       |
| `/products/industrial-ro`             | industrial RO plant Ahmedabad                | 500 to 50,000 LPH, PLC                  |
| `/products/water-softener`            | water softener plant Ahmedabad               | hard water, scale, society, boiler      |
| `/products/residential-ro`            | home RO water purifier Gandhinagar           | RO+UV+UF, under counter, TDS controller |
| `/services/ro-water-purifier-service` | RO service in Gandhinagar                    | RO repair, filter change, AMC           |
| `/services/industrial-commercial-ro`  | RO plant installation and AMC, Ahmedabad     | maintenance, site survey                |
| `/services/water-softener-service`    | water softener service, resin replacement    | hardness test                           |
| `/services/pressure-pump-service`     | pressure booster pump sales and repair       | low water pressure                      |
| `/faqs`                               | questions before buying                      | TDS level, reject water, running cost   |
| `/projects`, `/about`, `/contact`     | proof, company name, address in Sargasan     | Shubh Aqua Service                      |

## What you need to do

**Before the site goes online**

1. **Email:** `info@shubhglobal.com` cannot receive mail (the domain has no mail setting). Give a working address in Website Settings.
2. **One address:** the old site answers on both `www.shubhglobaltrade.com` and `shubhglobaltrade.com`. Choose one at the host, redirect the other permanently, and set the same in `NEXT_PUBLIC_SITE_URL`.
3. **Resend:** verify your own domain and enter the settings at the host.
4. **Supabase:** turn off public sign-up and turn on the check for leaked passwords.
5. **Read the new texts** in the admin panel, above all the ten new questions.
6. **ISO certificate:** have the number and date ready. The site says "ISO Certified" on the first screen.

**In the first week online**

7. Google Search Console: add the domain, send `sitemap.xml`, and ask for the home, product and service pages to be read.
8. Google Business Profile: it says "Shubh Aqua Service". If the business has a new name, change this profile; do not make a second one. Same address, phone and hours as the website.
9. Justdial has two listings, and Gharpedia shows a wrong shop number and wrong hours. Correct them. Spell the building the same everywhere ("Sahjananad" or "Sahjanand").

**When you can**

10. A price for one or more models, if you want prices in Google. This is optional.
11. A simpler mission and vision, as today's words could belong to any company. Suggestion: "To give homes, businesses and industry in Gujarat clean, reliable water." We did not change them, because they are your own statements.
12. Is 0.3 to 0.5 kg of salt per litre right for the softener? It looks high.

## Pictures

Nothing was made or replaced. `image-plan.md` has 5 real photos to take and 12 pictures with ready prompts. Most important: the industrial RO picture is only 450 pixels wide, the commercial RO picture shows another maker's name, and the softener picture stands for two things.

## Outside the website

1. **Reviews:** ask each satisfied customer for a Google review, with the link sent on WhatsApp after the job. Never buy or write them.
2. **Photos on Google:** one or two from a finished job every week, on the Business Profile.
3. **Listings with the same name, address and phone:** Justdial, IndiaMART, TradeIndia, Bing Places, Apple Business Connect.
4. **Links from people who know you:** ask clients (schools, hospitals, housing groups) and your suppliers of pumps, membranes and vessels to name you as their water partner or dealer, if it is true.
5. **Local groups:** Gujarat Chamber of Commerce, GIDC associations and local builders' groups have member lists with links.
6. **One useful story a month:** a finished job with the water before and after, with the customer's permission. This is what others link to.
7. **Avoid** bought links, link exchanges and hundreds of directory entries. They bring risk and no customers.

Look at Search Console after 8 to 12 weeks: which pages are shown, for which words, and where a title should be sharper.
