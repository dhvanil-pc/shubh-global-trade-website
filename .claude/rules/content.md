# Content

- `docs/source-facts.md` is the record of verified facts. If a fact is not there, leave it out and list it for the owner.
- Never invent specifications, client details, testimonials, certificates or numbers.
- Client logos are used unaltered apart from resizing, format and trimming. Never redraw them.
- Products and services: the database is the source once Supabase is connected; `src/content/catalog-seed.ts` is only the fallback and the seed. Regenerate the SQL with `npm run seed:sql`.
