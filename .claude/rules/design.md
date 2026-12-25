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
- Focus: fields (inputs, textareas, dropdowns) get one 2px blue edge on their own border, with the same corners; buttons and links get one 2px line around them, white on navy. Set once in `globals.css`; a component never adds its own focus border, ring or shadow.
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
- Trust strip (`KeyFacts`): four points chosen by the owner ("ISO Certified" carries "GeM Registered Seller" under it), on the same navy as the hero, with a thin sky line above it from 1024 and a 1px `sky/30` line between points. Values in `text-fact` (used only here), outline icons in sky (32, 36, 44px), never in tiles. Columns follow the words up to 78rem, even steps above that, two by two on phones (icons 36px, values up to 28px). Never a second blue here: bright blue means "button".
- Hero photo labels are real text pinned to points on the photo (`PhotoLabels`), 15px on phones to 17px on desktop. Never put them inside a drawing that scales with the photo. A test checks their size and place.
- Main menu 18px semibold, always navy and never with a line under it. A name turns blue only while the pointer is on its words (the owner asked for exactly this); top strip 16px. Hero buttons use the `hero` size (60px high); `xl` belongs to the closing band.
- Industries (`IndustryExplorer`): accordion on pale blue. The open place is a white panel with its name in blue, and the tall photo beside it changes with it. From 1024 exactly one is open; on phones rows stay open until pressed again, and the photo is inside the panel with its caption below. Each place names the systems that suit it, and a line under "Enquire now" says which one the form opens with. Photos show our own systems and captions begin "Example system:"; never say or suggest which client or kind of place they were taken at.
- Questions (`Faq`): one open at a time (the owner asked for this), on a mist panel with its name in blue, like the open industry. `OneOpen` keeps the pressed question in place while the other closes. An answer starts with the short answer (semibold, navy), then an empty line and the details in short paragraphs at 17 to 18px. Answers are always in the page. No prices, warranty length or times. No FAQPage structured data: Google no longer shows it (checked December 2026).
- Why choose us: photos of our own work on the left, six benefits (the last: GeM registered) as one ruled list on the right (`Reasons`, shared with About). No tiles, no table.
- Quote band (`CtaBand`): one heading, one sentence, two buttons and a WhatsApp link, straight edges. On a product or service page it gets the item, so the form opens with it chosen. No large phone numbers or email, here or in the footer.
- Capacity explorer (size finder): off the site for now, at the owner's request (24 December 2026). `CapacitySection` and its files are kept, unused, so it can return to the homepage (navy, between products and services) and the top of the products page. Its two browser tests are skipped until then. Design: value with minus and plus buttons, slider with a 40px marker, the answer, then the systems. Slider, scale and bars share one grid column. A matching row says so in words as well as colour. Works as a plain chart without JavaScript.
- How an installation works: four pictures in `pipe-scenes.tsx`, drawn from our own installations (blue vessels, black control valves, blue filter housings, white pipe). On the blue ground, bodies are cyan or navy with white or navy edges. The pipe belongs to this section only: the owner does not want it repeated elsewhere.
- Clients: heading outside, nine logos three by three at every width. Every logo sits in the same box, sized by equal area in `client-logos.tsx`; names start on one line.
- Projects: photos keep their own shape. First caption line is the capacity or the kind of system, second line what was installed.

## Claims

- No commitments anywhere: no warranty length, installation time, response time, price promise or guarantee. Warranty is "Available, depends on the product". A test checks the public pages for this.

## Motion

- The owner asked for basic animation across the site: light, and never at the cost of speed. No animation library.
- Opening: the hero photo fills like a tank. Two drawings run once when reached (capacity bars, water in the pipe).
- Page change: the new page fades in over the old one in 200ms (`PageTransition`, website and admin). The header stays still.
- Blocks marked `data-reveal` rise 20px into place once, when reached. Mark a heading, a card or a whole block, never single lines, and nothing that is on the first screen of a page. New sections get it too.
- Buttons give slightly when pressed; photos on cards grow a little under the pointer.
- Everything stops under reduced motion and is complete without JavaScript.

## Icons

- General icons: `lucide-react`. Brand icons (WhatsApp, Instagram, Facebook): `src/components/shared/brand-icons.tsx`, always the real mark. Do not add an icon library that ships thousands of marks in one file (it made every page slow in development). Never emoji, never a look-alike such as a camera for Instagram.
- Logo: `<Logo />` on white, `<Logo isOnDark />` on navy (same file with white lettering, no box behind it).

## Images

- Only photos from the company's own jobs may appear as projects. Supplier or stock-looking pictures may illustrate a product, never an installation.
- Do not enlarge the 480px video stills beyond about 300px on screen.

## Admin: "SGT Admin"

For an owner who is not technical. The owner asked for these standards to be kept on every admin page.

- Name and logo: "SGT Admin" (`ADMIN_NAME`) beside the company logo in the menu, on the login card and in the browser tab.
- Same tokens and type as the site: navy menu, white panels on mist, blue for every action. No progress bars beside figures and no "needs attention" warnings anywhere (the owner asked for this).
- Every page starts with `AdminHeading`: the name, one sentence that says what the page is for, and the main button at the right (full width on phones).
- Content sits in `Panel`: white, `rounded-card`, 20px inside on phones and 28px from 768, title `text-h3`, one grey sentence under it. 12px between panels on phones, 20px from 768. A list inside a panel starts with a 2px navy line and has thin lines between rows.
- Buttons: solid blue for the main action (one per page or open form), outlined blue for the rest, `ghost` for "Change order", red outline only for deleting. 48px high, 44px (`sm`) inside rows. The words name the action: "Add product", "Save changes", never "Submit" or "OK".
- Words: simple English. "On website" (blue) and "Hidden" (grey), never "published", "draft", "slug" or "SEO". Every field has a plain label above it and an example where it helps. Optional parts say "(optional)".
- Loading: a thin line at the top of the screen while the next page loads (`PageProgress`, website and admin, only after 150ms), a loading screen with a turning circle for admin pages (`PanelLoading`), and `isBusy` on every `Button` that saves, sends, deletes or adds a photo. New buttons that wait for the server use `isBusy`.
- After an action a `Notice` says what happened, with Undo where it can be taken back. Changes show at once and go back by themselves if saving failed.
- Menu, in the owner's order: Dashboard, Products, Categories, Services, Enquiries, Projects, Clients, FAQs, Website Settings, SEO Settings, Admin Profile. Enquiries shows the number of new ones. Computers: all at the left, 240px wide, in 40px rows of 15px text, with a thin line before the settings; logo and "SGT Admin" on one line above, "See website" and "Sign out" below. All of it fits a window of 700px high; on a lower one only the list scrolls (the owner asked for a compact menu). Phones and tablets: Dashboard, Enquiries, Products and Menu at the bottom; Menu opens the full list. The bar steps aside on a page with a save bar (`data-save-bar`).
- Dashboard: four KPI cards (`KpiCard`: name, figure, the figure in two or three words), pending enquiries, quick actions two by two, recent changes, what is asked for most, and Help with short steps. On a phone the order is: the two enquiry figures, pending enquiries, the two website figures, quick actions, the rest, so the first waiting person is on the first screen at 390 x 664 (a test checks this). Everything comes from one database call (`dashboard_summary`). Only facts from the database: no visitor numbers, because nothing measures them.
- Enquiries: newest first, 20 on a page, one white row each that opens the enquiry. Tabs All, New (with its number), Contacted, Closed and one search box with the magnifier inside, as on the other lists; it searches the database, so from 640 it also has the word "Search". Every row that shows a person has `EnquiryContact`: Call and WhatsApp as two 44px squares, from 1280 with the number written out and, on a closed enquiry, without edges. Numbers and answer links come from `enquiryLinks`, which adds a missing +91. Status is a badge with a word, never a colour alone. On the enquiry: one panel with the number, Call, WhatsApp and the status (saved at once, with Undo) under one line that says what to press next; then what they wrote, with the email address as a link and the message last at full width; then the private note. On a phone in that order, so the call, the status and the need are on the first screen (a test checks this); from 1280 reading is on the left and acting on the right, always in the same place. When only one thing is on a page, leave the space below it empty.
- Categories: each one is a panel with its products inside. Products without a category come first, with a menu to choose one. "Choose products" ticks products in or out. One thing is open at a time.
- Lists: one white row per item, which opens the item. Rows with columns are a grid, never flex-wrap, so nothing drops to a second line. Order is changed with up and down buttons, never with numbers.
- Forms: `ItemForm`. One column, the card visitors will see beside it where there is one, one save bar at the bottom that also holds the switch. Website Settings is one long form in two sections that start closed (Business details, whose parts each start under a 2px navy line: phone, email, WhatsApp and enquiry emails; address; opening hours; places; social media. A section with a mistake opens on Save), and its last section shows or hides the menus of the admin panel (`OPTIONAL_MENUS`; Dashboard and Website Settings always stay); SEO Settings opens one page at a time. Google words and the page address are filled in automatically and stay folded. Leaving with unsaved changes asks first.
- Write with AI (`WriteWithAi`, products, services and questions): one outlined button above the texts it fills in. It opens a box in place with one field and "Write text". The message with Undo stands above the new texts, never over them, and names every number or promise the owner did not give. The owner always reads and saves. The owner wants AI for writing website texts only: no replies to enquiries, no chatbot.
- Deleting is only possible at the bottom of the item's own page or form, after a second question.
