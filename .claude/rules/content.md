# Content

- `docs/source-facts.md` is the record of verified facts. If a fact is not there, leave it out and list it for the owner.
- Never invent specifications, client details, testimonials, certificates or numbers.
- Client logos are used unaltered apart from resizing, format and trimming. Never redraw them.
- Products, services, categories, projects, clients, FAQs, business details and the search texts of the pages: the database is the source, changed in the admin panel. `src/content` holds only the saved copy (used in an outage) and the seed. Regenerate the SQL with `npm run seed:sql`. Never write a phone number, address or opening time into a page.
- A replaced photo in `public/images` gets a new file name, because browsers and the server keep pictures for 31 days.
- New pictures are WebP, no wider than 1600px (logos: lossless WebP). Only the share picture (JPEG) and the app icons (PNG) keep their format, because other apps need it. Uploads in the admin panel become WebP by themselves.
