# Content and blog strategy (Phase 1)

Prepared 30 December 2026. This file lists what to write and why. No articles are written or published in Phase 1.

Rules for every piece:

- Use only facts from `docs/source-facts.md` or confirmed by the owner. Where a fact is missing (prices, AMC inclusions, pump models, response times), the piece waits or leaves it out.
- Do not copy competitor text. Do not repeat claims the owner asked to drop (warranty years, installation times, same-day response, "no hidden costs").
- Each piece names Ahmedabad and Gandhinagar only where it is true and useful.
- Search volumes are monthly, India-wide, Google Ads, through DataForSEO (29 Dec 2026). "n/v" means not verified (no Google Ads figure).

---

## 1. Missing product and service content (do first, Phase 2)

| Page | What is missing | Why (evidence) |
| --- | --- | --- |
| `/products/commercial-ro` | Capacity models (Product Range), choosing guide, site needs, 4 to 6 FAQs, linked projects (25, 50, 100, 120 LPH jobs) | "100 LPH RO plant" 1,600, "50 LPH" 1,600, "commercial RO plant" 1,600, "commercial RO plant price" 260 |
| `/products/industrial-ro` | Capacity models, industries served in Gujarat with examples, raw water and TDS guidance, pre-treatment, FAQs | "industrial RO plant manufacturer in ahmedabad" 260, "industrial RO plant" 1,000, "1000 LPH RO plant price" 1,600 |
| `/products/water-softener` | Home vs industrial softener, hardness test, sizing by family size or LPH, salt and resin, FAQs | "water softener for home" 33,100, "water softener for bathroom" 12,100, "water softener in ahmedabad" 110 |
| `/products/residential-ro` | RO vs RO+UV+UF, TDS controller, under-sink option, filter change schedule | "home RO water purifier" 6,600, "under sink RO" 9,900, "RO UV UF water purifier" 2,400 |
| `/products/pressure-pump` | Any figures at all: brands, sizes (HP), single or multi-floor use, booster vs pressure pump | "pressure pump for home" 12,100, "pressure pump for bathroom" 5,400, "pressure booster pump" 3,600 |
| `/services/ro-water-purifier-service` | Common faults and fixes, brands repaired (no authorised-centre claim), areas, how to book | "ro service in ahmedabad" 480, "ro service near me" 60,500 |
| `/services/amc-contract` | What is included (visits, parts), who it is for, how renewal works | 1-star reviews in 2023/24 were all about after-sales; "ro amc near me" 70 |
| `/services/water-softener-service` | Resin replacement, regeneration problems, hardness testing | "water softener resin" 1,300, "water softener salt" 2,900 |
| `/services/pressure-pump-service` | Common pump faults, repair process, spare parts | "pressure pump repair in ahmedabad" 10 |
| `/ahmedabad`, `/gandhinagar` | New pages, see `local-seo-strategy.md` section 5 | City searches in both cities |
| `/projects` | A short story per project: where (area), what problem, what was installed, capacity | Case studies build trust and target capacity words |
| `/about` | GeM registration (when the seller ID is shared), team, real photos | Trust for institutional buyers |

## 2. Product specifications to collect from the owner

Needed before Phase 2 can write the product sections above:

1. RO plant capacities actually supplied, with membrane count, pump and recovery figures as the business quotes them.
2. Softener capacities, resin volume, valve type (manual or automatic) per size.
3. Pressure pump brands and models sold and repaired.
4. AMC: number of visits, parts included, what costs extra.
5. Areas and industrial estates visited in both cities.
6. Which clients may be named on city pages and case studies.
7. GeM seller ID or proof (to show "Available on GeM").

## 3. FAQs to add (beyond the 19 already in `src/content/faqs.ts`)

Each should go on the product or service page it belongs to (and in the FAQ page where useful). Answers only from owner-confirmed facts.

- How long does an RO membrane last? (`ro membrane life` 110)
- What happens to RO reject water and can it be reused? (`ro reject water` 140)
- How often should RO filters be changed? (existing question; add to residential RO page)
- Do I need a water softener for borewell water? (`water softener for borewell water` 720)
- Can a water softener be used with an RO plant? (pre-treatment)
- How much salt does a softener use? (`water softener salt` 2,900)
- Which pressure pump do I need for a two- or three-floor house?
- Will a pressure pump work with an overhead tank?
- What is LPH and how do I convert litres per day to LPH?
- Do you give a water test report before quoting?
- Can schools and government offices in Gandhinagar buy through GeM? (existing; add to city page)

## 4. Buying guides, comparisons, installation and maintenance guides

| Type | Topic | Target page |
| --- | --- | --- |
| Buying guide | How to choose an RO plant capacity for a school, hospital, hotel or factory | Guide + link to commercial and industrial RO |
| Buying guide | Choosing a water softener for a flat or bungalow | Guide + softener |
| Comparison | RO vs water softener: which one does your water need? | Guide + FAQ |
| Comparison | Commercial vs industrial RO plant | Existing FAQ, expand to a guide |
| Comparison | Pressure pump vs booster pump for homes | Guide + pumps |
| Installation | What your site needs before an RO plant is installed | Guide + industrial RO |
| Maintenance | RO plant maintenance checklist (daily, monthly, yearly) | Guide + AMC |
| Maintenance | Softener regeneration problems and fixes | Guide + softener service |

## 5. Blog topics (28)

Suggested route: `/guides/<slug>` (see `seo-audit.md` 4.8). Business value: H = leads enquiries directly, M = supports a product page, L = awareness only.

| # | Working title | Main keyword (volume) | Intent | Business value | Links to |
| --- | --- | --- | --- | --- | --- |
| 1 | What is TDS in water, and what TDS is safe to drink? | what is tds (22,200); tds level for drinking water (14,800) | Informational | M: brings home buyers to RO | Residential RO, FAQ |
| 2 | Which RO plant capacity do you need? A simple LPH guide | 100 lph ro plant (1,600); 50 lph (1,600) | Commercial | H | Commercial RO |
| 3 | 100 LPH RO plant: who it is for, space and power needed | 100 lph ro plant (1,600) | Commercial | H | Commercial RO model |
| 4 | 500 LPH RO plant for schools, hospitals and hotels | 500 lph ro plant (1,300); price (1,000) | Commercial | H | Commercial RO |
| 5 | 1000 LPH RO plant: planning an industrial plant | 1000 lph ro plant (1,000); price (1,600) | Commercial | H | Industrial RO |
| 6 | What decides the price of an RO plant (without fixed price lists) | commercial ro plant price (260); ro plant ki kimat (10) | Commercial | H | Quote page |
| 7 | RO vs water softener: which does your home need? | ro vs water softener (20); water softener kya hai (50) | Informational | M | Softener, residential RO |
| 8 | Signs of hard water in your bathroom, and what fixes them | water softener for bathroom (12,100) | Commercial | H | Softener |
| 9 | Water softener for a bungalow or flat: how to size it | water softener for home (33,100) | Commercial | H | Softener |
| 10 | Water softener for borewell water | water softener for borewell water (720) | Commercial | H | Softener |
| 11 | Water softener salt and resin: how much and how often | water softener salt (2,900); resin (1,300) | Informational | M | Softener service |
| 12 | How to test water hardness at home and when to call us | water hardness test (1,600) | Informational | M | Softener, quote |
| 13 | Pressure pump for home: single floor vs multi-floor | pressure pump for home (12,100) | Commercial | H | Pressure pumps |
| 14 | Low water pressure in the bathroom: causes and fixes | pressure pump for bathroom (5,400) | Commercial | H | Pressure pumps |
| 15 | Pressure booster pump vs normal pressure pump | pressure booster pump (3,600); for home (1,600) | Commercial | M | Pressure pumps |
| 16 | How often should RO filters and membranes be changed? | ro membrane life (110); how often change ro filter (n/v) | Informational | M | RO service, AMC |
| 17 | RO reject water: how much is normal and how to reuse it | ro reject water (140) | Informational | L | FAQ, commercial RO |
| 18 | RO not working? 7 common problems and when to call a technician | ro repair near me (12,100) | Transactional | H | RO service |
| 19 | Kent, Aquaguard or Livpure purifier service: what we can repair | kent ro service ahmedabad (10); aquaguard service ahmedabad (20) | Transactional | H | RO service (no authorised-centre claim) |
| 20 | What an RO AMC covers, and is it worth it? | ro amc near me (70); ro amc price (30) | Commercial | H | AMC |
| 21 | Under-sink RO vs wall-mounted RO for kitchens | under sink ro (9,900) | Commercial | M | Residential RO |
| 22 | RO + UV + UF purifiers explained | ro uv uf water purifier (2,400) | Informational | M | Residential RO |
| 23 | RO water coolers for offices and schools | ro water cooler (1,600) | Commercial | H | Commercial RO, projects |
| 24 | RO plants for hospitals and clinics: what to plan | ro plant for hospital (20) | Commercial | H | Industrial / commercial RO |
| 25 | Buying water treatment through GeM: a guide for Gandhinagar offices and schools | n/v | Commercial | H (if GeM confirmed) | About, Gandhinagar page |
| 26 | Water problems we see in Gandhinagar homes (from our service visits) | n/v (local) | Informational | M | Gandhinagar page |
| 27 | Industrial water treatment in Ahmedabad's industrial estates: RO, softener and pre-treatment | water treatment plant in ahmedabad (210) | Commercial | H | Industrial RO, Ahmedabad page |
| 28 | Case study series: one post per completed project (e.g. 1,500 L softener with carbon filter) | capacity and product words | Commercial | H | Projects, products |

Topics 26 and 27 need the owner's real observations; without them they become generic and should be skipped.

## 6. Hindi and Gujarati opportunities (later, P3)

Measured volumes (India, DataForSEO): "आरओ प्लांट" 210, "वाटर सॉफ्टनर" 110, "पानी साफ करने की मशीन" 110, "आरओ सर्विस" 40, "ro plant kitne ka aata hai" 20, "water softener kya hai" 50, "પાણી શુદ્ધિકરણ" 10. Gujarati-script searches for our products mostly have no Google Ads figure.

Recommendation: no separate Hindi or Gujarati website now. In Phase 2, add a short Gujarati line on the city pages and the contact page (for example how to call or WhatsApp in Gujarati), and use Hinglish words customers use ("khara pani") inside FAQs where natural. A full Gujarati version is a later decision for the owner.

## 7. AI search readiness (GEO)

AI answer tools (Google AI Overviews, ChatGPT, Perplexity) quote pages that answer one question clearly and show who is behind them.

- Keep one clear question-and-answer per FAQ, answer in the first sentence, then detail. Already the style of `src/content/faqs.ts`.
- Put key facts in plain text, not only in images: capacities, areas served, services, since 2009, GeM (when confirmed).
- Keep LocalBusiness, Service, FAQPage and BreadcrumbList schema (already in place) and add `geo` and `sameAs` (see `seo-audit.md`).
- Add an "About Shubh Global Trade" summary paragraph that tools can quote: who, where, what, for whom, since when.
- Guides get a visible date and "Written by Shubh Global Trade, Sargasan, Gandhinagar" line.
- Keep the same business facts across the website, Google Maps and directories, because these tools cross-check sources.

## 8. Publishing rhythm (suggestion)

- Phase 2: product and service content, two city pages, FAQ additions.
- After Phase 2: 2 guides a month, starting with topics 2, 8, 13, 18, 9, 20 (highest enquiry value), then capacity and case study posts.
