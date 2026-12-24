# Design rules: the plant room record

Real installations shown large and labelled like equipment. Real figures (litres per hour, pressure) are the graphic material. Modern but calm: the owner asked for "not too modern". Reasons and sources: `docs/redesign-plan.md`.

## Tokens (`src/app/globals.css`; no other colours)

- navy `#02366B` fields and headings | deep `#011B38` footer and drawing details | blue `#0A56A4` buttons, links, icons | cyan `#38B6EE` capacity bars and water, on navy or blue only
- tide `#D0E1F0` ground of the industries section only, so it stands apart from the paler sections around it
- stage `#DFEAF4` ground for cut-out products | mist `#EEF4F9` quiet section ground | sky `#BCD6EC` secondary text on navy | navy-line dividers on navy
- ink body text | slate secondary text | line dividers | green only for the WhatsApp icon and success
- Small corners: `rounded-control` (6px) on buttons, inputs and small photos, `rounded-card` (8px) on panels and large photos. Photos that touch the screen edge stay square. No gradients, glass, shadows on content, side rules, numbered circles or tick lists.

## Type

- Encode Sans for everything. Headings width 95, weight 650. `figures` utility for numbers and units: width 92, tabular. Body width 100.
- Sizes are tokens: `text-h1-home`, `text-h1`, `text-section` (homepage section names), `text-h2`, `text-title`, `text-card` (every card and industry name), `text-h3`, `text-lede`. The `vw` limits in them keep doubled text on a phone screen.
- Readable text is at least 14px on phones (13px for the size scale at 360), body lines about 75 characters (`max-w-[52ch]`), buttons 16px (18px in the hero and closing band).
- Sentence case. No small label above a heading. No arrow characters; use the Lucide icon where an action needs one.

## Mobile first (the owner's standing rule, for every page, section and new feature)

Most visitors are on a phone. Design and test at 320, 375, 390 and 414px first, then tablet, then desktop. A change is not finished until all of this is true:

- No sideways scroll, also with text at 200%. Text at least 14px, answers and longer text 16 to 18px.
- Every button, link row and form control is at least 44px high; main controls 48px or more. Two buttons share one row (`phoneRow`, `phoneRowButton`), "Enquire now" solid and first, "View details" outlined.
- Short pages: 44px above and below a section, pictures 3:2 or lower on cards, small picture beside the name where the list matters more. Never add a section or a gap without checking the page height on a phone.
- The Call and WhatsApp bar covers nothing: `contact-space` in the footer, `data-clear-contact-bar` on a section with a form, `data-hide-contact-bar` on the quote page.
- Fast: correct `sizes` for the phone, no new library or heavier image without a reason.
- A phone-only change uses `max-md:` or `max-sm:` classes and leaves 768px and wider exactly as it was.
- `tests/e2e/mobile.spec.ts` passes. New pages are added to its list.

Phone patterns: hero photo starts within 460px of the top; trust strip two by two; product pictures 3:2 (from 640: 2:1); service cards with an 88px picture; the open industry has a navy bar with white text; projects two columns, all 4:5; client logos in equal bordered boxes; "Why choose us" with one low row of photos under the heading; footer with logo and social icons in one row.

## Layout

- `page-width` for normal content. For halves that run to the screen edge: a `@container` section with `pad-page-start` or `pad-page-end` on the text half.
- Products, services and projects start with `SectionHeading`: a large name (`text-section`), no icon or drawing beside or under it (the owner does not want any), and one readable sentence in ink (never grey). Its "View all" button is solid blue (the owner asked for this), sits at the right, and moves below the cards on phones. Order and grounds, agreed with the owner: hero (navy and photo), trust strip (navy), products (mist), services (white), industries (tide), projects (mist), clients (white), why choose us (mist), how an installation works (blue, heading left and sentence right; the owner approved exactly this design), questions (white), quote band (navy, straight edge), footer (deep). A test checks the order.
- Strong 2px navy line starts a list or table; thin lines divide it (`RuledList`, `SpecTable`, `ProductLinks`).
- One primary action per section. "Request a quote" is the solid button, calling is outlined.

## Section patterns

- Header: strip with location, mobile number and Instagram only (from 768), then a white bar with a normal quote button. The owner asked for no opening hours there.
- Cards have no border. Products: white on mist, square picture (3:2 on phones), name, capacity, use. Services: mist on white, picture beside the list of jobs. The first three products in admin order; all services.
- Buttons: on a card, solid means enquire and outlined means read more. `ItemActions` gives every product and service the same pair, "Enquire now" (opens the form with the item chosen, `quotePath({ item })`) and "View details". On a homepage card the second one covers the whole card. "Request a quote" is the general button for the header, hero and closing band. Labels live in `homeContent.actions`.
- Services page: the same panel, larger, with the use in one sentence above the jobs.
- Trust strip (`KeyFacts`): four points chosen by the owner, on the same navy as the hero, with a thin sky line above it from 1024 and a 1px `sky/30` line between points. Values in `text-fact` (used only here), outline icons in sky (32, 36, 44px), never in tiles. Columns follow the words up to 78rem, even steps above that, two by two on phones (icons 36px, values up to 28px). Never a second blue here: bright blue means "button".
- Hero photo labels are real text pinned to points on the photo (`PhotoLabels`), 15px on phones to 17px on desktop. Never put them inside a drawing that scales with the photo. A test checks their size and place.
- Main menu 18px semibold, current page blue with the line under it; top strip 16px. Hero buttons use the `hero` size (60px high); `xl` belongs to the closing band.
- Industries (`IndustryExplorer`): accordion on pale blue. The open place is a white panel with its name in blue, and the tall photo beside it changes with it. From 1024 exactly one is open; on phones rows stay open until pressed again, and the photo is inside the panel with its caption below. Each place names the systems that suit it, and a line under "Enquire now" says which one the form opens with. Photos show our own systems and captions begin "Example system:"; never say or suggest which client or kind of place they were taken at.
- Questions (`Faq`): `Disclosure` rows, answers always in the page. No prices, warranty length or times. No FAQPage structured data: Google no longer shows it (checked December 2026).
- Why choose us: photos of our own work on the left, five benefits as one ruled list on the right (`Reasons`, shared with About). No tiles, no table.
- Quote band (`CtaBand`): one heading, one sentence, two buttons and a WhatsApp link, straight edges. On a product or service page it gets the item, so the form opens with it chosen. No large phone numbers or email, here or in the footer.
- Capacity explorer (size finder): off the site for now, at the owner's request (24 December 2026). `CapacitySection` and its files are kept, unused, so it can return to the homepage (navy, between products and services) and the top of the products page. Its two browser tests are skipped until then. Design: value with minus and plus buttons, slider with a 40px marker, the answer, then the systems. Slider, scale and bars share one grid column. A matching row says so in words as well as colour. Works as a plain chart without JavaScript.
- How an installation works: four pictures in `pipe-scenes.tsx`, drawn from our own installations (blue vessels, black control valves, blue filter housings, white pipe). On the blue ground, bodies are cyan or navy with white or navy edges. The pipe belongs to this section only: the owner does not want it repeated elsewhere.
- Clients: heading outside, nine logos three by three at every width. Every logo sits in the same box, sized by equal area in `client-logos.tsx`; names start on one line.
- Projects: photos keep their own shape. First caption line is the capacity or the kind of system, second line what was installed.

## Claims

- No commitments anywhere: no warranty length, installation time, response time, price promise or guarantee. Warranty is "Available, depends on the product". A test checks the public pages for this.

## Motion

- One opening moment (the hero photo fills like a tank) and two drawings that run once when reached (capacity bars, water in the pipe). Words and photos are never hidden or delayed.
- Everything stops under reduced motion and is complete without JavaScript.

## Icons

- General icons: `lucide-react`. Brand icons (WhatsApp, Instagram, Facebook): `react-icons/si`, always the real mark. Never emoji, never a look-alike such as a camera for Instagram.
- Logo: `<Logo />` on white, `<Logo isOnDark />` on navy (same file with white lettering, no box behind it).

## Images

- Only photos from the company's own jobs may appear as projects. Supplier or stock-looking pictures may illustrate a product, never an installation.
- Do not enlarge the 480px video stills beyond about 300px on screen.

## Admin

Same tokens and type. White panels on mist, tables with stacked rows on phones, status as text plus colour.
