# Content

- City pages (`/ahmedabad`, `/gandhinagar`, texts in `src/content/cities.ts`) say what is only true there: how we work in that city, the water there from an official source with a link, and questions from there. A page for another place needs facts of its own; never copy one and change the name.
- `docs/source-facts.md` is the record of verified facts. If a fact is not there, leave it out and list it for the owner.
- Never invent specifications, client details, testimonials, certificates or numbers.
- Client logos are used unaltered apart from resizing, format and trimming. Never redraw them.
- Products, services, categories, projects, clients, FAQs, blog posts, business details and the search texts of the pages: the database is the source, changed in the admin panel. `src/content` holds only the saved copy (used in an outage) and the seed. Regenerate the SQL with `npm run seed:sql`. Never write a phone number, address or opening time into a page. The one detail in code is the GeM seller ID (`src/config/company.ts`), shown by `GemSeller`.
- Texts that change in `src/content` do not reach a database that is already filled. A file in `supabase/updates` brings them there, only where the old text is still unchanged; the owner runs it.
- A replaced photo in `public/images` gets a new file name, because browsers and the server keep pictures for 31 days.
- New pictures are WebP, no wider than 1600px (logos: lossless WebP). Only the share picture (JPEG) and the app icons (PNG) keep their format, because other apps need it. Uploads in the admin panel become WebP by themselves.
- Blog posts stand in the database only, never in `src/content` or in this public repository. Each one answers one question people really search for, in short paragraphs and simple English, starts with the answer, names the official source of a figure with a link, and links to our own pages where they help. No invented jobs, clients, visits, prices, brands or service times. A post must be read by the owner before it goes live. TDS is never a reason to call water safe or to sell an RO system by itself: say that a water test decides.
