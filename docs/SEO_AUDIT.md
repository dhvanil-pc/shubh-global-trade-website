# SEO audit

28 December 2026. This is the check before the website goes online. The full SEO work was done on 26 December (`seo-report-2026-12-26.md`, plan and keyword map in `seo-plan.md`). This audit looked for what was still wrong.

The production build was checked on a local server, because the new site is not online yet. All 18 public pages were read without JavaScript, as a simple search engine reads them. Nobody can promise a place in Google.

## Result per area

| Area                              | Result    | What was seen                                                                                                                                       |
| --------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Titles and descriptions           | Good      | 18 pages, all different. Titles 35 to 60 characters, descriptions 142 to 159                                                                        |
| Canonical address                 | Good      | Right and complete on every page. A link with a chosen item, or from an advertisement, still points to the one page                                 |
| Headings                          | Good      | One h1 on every page, no level skipped                                                                                                              |
| Text and links without JavaScript | Good      | All there. The main part has 146 (Contact) to 835 words (Home)                                                                                      |
| Search engines and apps           | Good      | 15 programs, such as Google, Bing, WhatsApp and AI assistants, get the title, description and share picture in the head of the page (3 pages tried) |
| Share pictures                    | Good      | Every page has one. All open, all are JPEG, 34 to 114 KB                                                                                            |
| Structured data                   | **Fixed** | See points 1 to 3 below. No ratings, reviews, certificates or invented prices                                                                       |
| Internal links                    | Good      | None broken, none through a redirect. Every page can be reached from another page                                                                   |
| Picture texts (alt)               | **Fixed** | All 43 pictures (without our own logo) were compared with their text. One was not right (point 6)                                                   |
| Unknown and hidden pages          | **Fixed** | They answer 404 and stay out of search. The page had no name of its own (point 4)                                                                   |
| Old addresses                     | Good      | `/product/...` leads permanently to the new page, an unknown one leads to Products. A slash at the end leads to the address without it              |
| Sitemap                           | **Fixed** | Exactly the 18 public pages, with photos, and with dates from the database. Photos of models were missing (point 5)                                 |
| robots.txt                        | Good      | Everything public may be read, and it names the sitemap                                                                                             |
| Admin panel                       | Good      | Its address stands in no public page, script, robots.txt or sitemap                                                                                 |
| SEO Settings in the panel         | Good      | The words reach the page and the share texts. A new product without them gets its name, short description and photo by itself                       |
| Duplicate texts                   | Good      | No two pages have the same title or description                                                                                                     |

## Found and fixed

|     | Problem                                                                                                                                                                                                 | Fix                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 1   | "Get directions" and the position given to Google used the middle of the map picture. That is not the pin: in a public example the two were about 200 metres apart. We did not measure it for your shop | Both now use the number Google gave the place. It is in the same map code, so nothing has to be entered again     |
| 2   | The business named beside a service, or beside a price, had no address. Google requires one                                                                                                             | Name, address, phone and website are now given everywhere                                                         |
| 3   | A day on which the shop is closed was left out of the opening hours. Google wants it written down                                                                                                       | Closed days are now written the way Google asks. Today the shop is open on all seven days, so nothing changes yet |
| 4   | The tab of the "Page not found" page only said "Shubh Global Trade"                                                                                                                                     | It now says "Page not found"                                                                                      |
| 5   | Photos of models in the Product Range were not in the sitemap                                                                                                                                           | They are now, each photo once                                                                                     |
| 6   | The Contact picture was described as a woman writing. She is on the phone and the notebook lies in front of her                                                                                         | The text now says what is in the picture                                                                          |

No title, description, page text or business fact was changed.

`tests/e2e/seo.spec.ts` now checks all of this on every page of the sitemap, so a new page is checked by itself. The three tests fail on the version before this audit and pass on this one.

## Questions for the owner

1. **Press "Get directions" once.** Does it open your shop? We did not open it ourselves, because the check may not send your details to other services.
2. **The name in Google Maps.** The place on the map is called "Shubh Aqua Service", the website says "Shubh Global Trade". Google compares name, address and phone. Which name is right?
3. **The business email.** The old address could not receive mail, so it was changed to info@shubhglobaltrade.com on 28 December 2026. Send a message to it to see that it arrives. It is also given to search engines.
4. **Two client names.** "Bapu College" has a logo that says "Bapu Gujarat Knowledge Village", and "Kishor Classes" one that says "Kishor Institute". Which names do they use?
5. **If your phone or opening hours change:** the words for the Contact page in SEO Settings contain them. Change them there too.

## Local search in Gandhinagar, Ahmedabad and Gujarat

We made general searches such as "RO plant supplier Gandhinagar" and "RO service near me Gandhinagar" and read some of the pages found. This is not a measurement of places or of how often people search.

- Justdial, IndiaMART and TradeIndia hold many of the first places. A good entry there and on Google Maps matters as much as the website.
- Strong local pages have what a buyer needs to decide: a table of sizes, photos of real jobs with a caption, signs of hard water, how a softener works, and what to send for a quote.
- Many companies have nearly the same page for every city or size. Google counts large numbers of such pages as spam. We do not advise it.

### What to do, the most useful first

|     | Idea                                                                                                                           | Value  | Effort | What we need from you                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ------ | ------ | ------------------------------------------------------------------- |
| 1   | Complete your Google Business Profile: name, address, phone and hours as on the website, services, service areas, website link | High   | Low    | Access to the existing profile. Do not make a second one            |
| 2   | Ask customers for a Google review after a job, and answer each review. Never pay for one, never write one yourself             | High   | Low    | A short message with your review link                               |
| 3   | Correct the entries on Justdial, IndiaMART, TradeIndia and Gharpedia: one name, one address, one phone                         | High   | Medium | Your logins there                                                   |
| 4   | Your own photos of finished jobs, with the size, the kind of place and the area                                                | High   | Medium | Original phone photos, and the customer's permission                |
| 5   | Add finished jobs under Projects with the area in the text, for example Sargasan or an industrial area in Ahmedabad            | High   | Low    | One or two jobs a month. The panel can do this today                |
| 6   | Say what an AMC visit includes. People search for this, and other local pages answer it                                        | High   | Low    | The list of checks and parts                                        |
| 7   | A short guide "RO or water softener?" with a comparison table. It could start as a longer answer under FAQs                    | Medium | Low    | Someone to read it through                                          |
| 8   | Hardness and TDS that you measured yourself, by area. Few pages have real local figures                                        | Medium | Medium | Your own test results, with the date                                |
| 9   | One plain price for a model. Google can then show it as a product                                                              | Medium | Low    | A price you want to be public. Not needed                           |
| 10  | A page for one kind of customer, for example housing societies or boilers, when you have real jobs and photos for it           | Medium | High   | Two or three finished jobs of that kind                             |
| 11  | Short videos of an installation on Google and Instagram, with a link to the website                                            | Medium | Medium | Phone videos                                                        |
| 12  | The most important pages in Gujarati                                                                                           | Medium | High   | A good translator, not a machine. Best after some months of figures |

### What we do not advise

- A page for every city or area with nearly the same words.
- Bought reviews, or stars and prices in the code that the page does not show.
- Words such as "manufacturer" or "number one" that a customer cannot check.
- Special files or texts for AI assistants. Google says that good normal pages are enough.

## Before the site goes online

1. **One address.** Choose `shubhglobaltrade.com` or `www.shubhglobaltrade.com` at the host. The other must lead to it permanently. The version Google knew in December was the one with `www`, so both must work.
2. Set the same address in `NEXT_PUBLIC_SITE_URL` **before the build**. It is built into every page. After a change, build again.
3. Turn off the free address that the host gives the site, or make it lead to your own address, so that the site is not online twice.

## The first week online

| Day | What to do                                                                                                   | Where                               |
| --- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| 1   | Open the home page with and without `www`. Both must end at the same address                                 | Browser                             |
| 1   | Open an old address, for example `/product/commercial-ro`. It must lead to the new page                      | Browser                             |
| 1   | Add the domain. The code can be entered in the panel under SEO Settings, Website                             | Google Search Console               |
| 1   | Send the sitemap: `/sitemap.xml`                                                                             | Google Search Console               |
| 1   | Check the home page, one product, one service and Contact with "URL inspection", then "Request indexing"     | Google Search Console               |
| 2   | Test Contact (LocalBusiness) and one service page (breadcrumbs). There should be no errors                   | search.google.com/test/rich-results |
| 2   | Add the site. It can take everything over from Search Console                                                | Bing Webmaster Tools                |
| 2   | Put the website address in your Google Business Profile and compare name, phone and hours                    | Google Business Profile             |
| 3   | Send yourself the link of a product on WhatsApp. The photo and the title must appear                         | Phone                               |
| 3   | Put the new address on Facebook, Instagram, Justdial, IndiaMART and TradeIndia                               | Each website                        |
| 7   | Look at "Pages": are pages missing, and why? Look at "Page not found (404)" for old addresses we do not know | Google Search Console               |

After that, look once a month at "Performance": which words bring people, and which page do they see? New pages need some weeks. Wait 8 to 12 weeks before changing titles.

## Not tested

- Google's own test of structured data, because it only reads pages that are online. The data was checked against Google's written rules.
- Places in Google, visitors and how often people search. No tool for this was available.
- The live website, the live database and the redirects of the host.
- During a database failure the site shows its saved copy. A product that was added later in the panel is not in that copy. Its page then says "This page is temporarily unavailable" with an error status and never 404, so a search engine comes back later and does not drop the page.

## For the next developer

- Everything for search engines is in `src/lib/seo` and `src/app/sitemap.ts`. The words come from the database.
- Never read a position from the map code: `!2d` and `!3d` are the middle of the picture. `directionsHref` uses the number after `!1s0x...:`, which Google calls the cid.
- Without JavaScript the 404 page is empty. This comes from Next.js. The status, the title and "noindex" are right.
- Google's rules, read on 28 December 2026: [local business](https://developers.google.com/search/docs/appearance/structured-data/local-business), [spam](https://developers.google.com/search/docs/essentials/spam-policies), [what changed](https://developers.google.com/search/updates).
