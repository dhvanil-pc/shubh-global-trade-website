# Redesign plan, December 2026

## Why the first design was replaced

Every section used the same recipe: pale band, left heading, thin line, grey text. No photo was wider than about 550px. It leaned on stock patterns (numbered circles on a line, side rules, rounded cards, tick lists, a wave divider). Nothing on it could only belong to a water treatment installer. Section scores from the audit ranged from 3 to 6 out of 10.

## Direction: the plant room record

Real installations shown large and labelled like equipment. Real figures (litres per hour, pressure, capacity) are the graphic material. Colour comes from the job itself: blue vessels, white pipework, navy from the logo. Solid colour areas, small corners and one typeface (Encode Sans).

**Revised after owner feedback, 24 December 2026:** modern, but not too modern. Headings, figures and buttons are smaller and calmer, corners are softened, and the quote button is a normal button. The site makes no commitments about warranty length, installation time, response time or price.

The one bold idea is the **white pipe**: the pipework in the company's own photos becomes the drawing that carries water through the installation steps. The **capacity scale** stays as the working centre of the homepage and becomes something you can drag.

**Second round of owner feedback, 24 December 2026:** top strip shows only location, mobile number and Instagram. "Our products" (three, then all) and "Our services" are separate, plainly named sections. "How an installation works" keeps its blue design and words, with clearer pictures of our own kind of equipment. "Why choose us" is six short reasons instead of a table. The simple "Request a quote for your site" band with the water line is back, and the footer is light, in four columns, without large numbers. Where the table below differs, this paragraph wins.

**Third round, 24 December 2026.** The owner asked for larger section names, easier subtitles, better product and service cards, a more creative "Why choose us", smaller installation pictures and a dark footer. The ten reference sites were viewed as full-page pictures first:

- jyotihydrotech.com, aksharwatertech.com, filtsap.com: "View all" beside the section heading. Used for products, services and projects.
- mgrotechnology.com, poll-cont.in, culligan.com: picture-first cards in threes, with a button in the same place on every card. Used for the product and service cards.
- raghavrajwatertreatment.com: reasons placed around one central picture. Used for "Why choose us", with a real installation instead of a stock person.
- unitechwater.co.in, interglobeindia.com, shreeapenterprises.com, swatiwater.com: strong colour bands and dark footers. Only the dark footer was used. Their counters, carousels and ratings were not.

**Fourth round, 24 December 2026: refinement towards 9.5.** Larger hero text, buttons and photo labels; borderless product and service cards with two buttons; a touch-friendly size selector; clients three by three with the heading outside; "Why choose us" as photos beside one list; a straight quote band; the logo with white lettering in the footer; real brand icons. References viewed: culligan.com/commercial (borderless cards), quench.culligan.com (thick slider track, value box, logo strip), crystalquest.com (large tap targets), ecowater.com (photo beside a ruled list), kinetico.com (white logo lettering on dark). Where earlier notes differ, this paragraph wins.

**Fifth round, 24 December 2026.** New section order, "Industries we serve" and an FAQ. culligantexas.com matches each facility to the systems it needs, which became the idea for industries; the photo-card walls on quench.culligan.com and puretecwater.com are what we avoided. FAQ questions come from Indian water treatment sites and Quora; the list with sources is in `docs/seo-plan.md`.

**Sixth round, 24 December 2026.** The owner replaced the numbers strip with four trust points on solid blue, and asked for a lighter "Industries we serve" with a clear active row and a stronger button.

**Seventh round, 24 December 2026.** The bright blue trust strip did not match the header and hero, so it is now the same navy with a thin line above it and equal columns. fluencecorp.com shows the same fault (a bright band under a dark hero); quench.culligan.com uses a dark proof strip close to its header colour. Text sizes were set again in the same round: page titles are larger than section titles from tablets up, card names share one size, text lines are about 75 characters, and phone text is at least 14px (the size scale is slightly smaller on 360px screens). Where earlier notes differ, this paragraph wins.

**Eighth round, 24 December 2026.** Only the navbar, hero and trust strip: larger menu text and phone icons, taller hero buttons, photo labels as real text that keeps its size, strip headings 12% larger, stronger icons and thin lines between the points. Every other section was compared picture by picture with the version before and did not change.

**Ninth round, 24 December 2026: phones.** The owner made mobile-first usability the first priority from now on. Only screens below 768px changed: shorter hero, lower cards, compact services, projects in one photo shape, clear active industry, larger touch areas, shorter footer, and a contact bar that steps aside for forms. The homepage is about 20% shorter on a phone. The rule itself is in `.claude/rules/design.md`, and `tests/e2e/mobile.spec.ts` checks it.

## Sources that shaped each section

| Section    | Pattern studied                                                                | What we do with it                                                    |
| ---------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Navbar     | amazonfilters.com, chiohd.com: utility strip and one heavy quote button        | Strip with place, hours and phones; normal quote button               |
| Hero       | trumpf.com: solid panel beside a wide photo; marley.co.uk: explained equipment | Navy panel, edge-to-edge site photo, labels that name visible parts   |
| Statistics | trumpf.com: number, unit, qualifier                                            | 2009 leads; three supporting facts                                    |
| Capacity   | endress.com: comparable markers; amazonfilters.com: finder on dark ground      | Draggable litres-per-hour marker across all products                  |
| Services   | marley.co.uk: tiles of clearly different size                                  | One large feature, three compact rows                                 |
| Projects   | hidro-water.com: capacity as the title; trumpf.com: uneven sizes               | Photos keep their true shape; "100 LPH" is the headline               |
| Clients    | protolabs.com: equal visual size                                               | One ruled sheet, logos sized by equal area, heading in the first cell |
| Process    | culligan.com: band of steps; hajster.com: duration as headline                 | Drawn pipe with real fittings                                         |
| Why us     | kaeser.com: evidence over adjectives                                           | Short list of facts beside a close photo of control valves            |
| Final CTA  | amazonfilters.com: half and half; ionexchangeglobal.com: enquiry starts here   | Large phone number, and product choices that open the quote form      |
| Footer     | burkert.com: address first on dark ground                                      | Phones and address first, logo on a white plate                       |

## Claims

"#1 Trusted & Certified" is no longer shown: a buyer has no way to check it. "15+ years" gives way to the clearer "2009". ISO is stated as wording, not as a statistic, until the certificate number is available. Warranty is only described as "available, depends on the product". The published warranty years, installation times, "same-day response" and "no hidden costs" were removed at the owner's request.
