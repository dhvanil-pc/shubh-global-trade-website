---
name: catalog-content
description: Add or edit a product, service, client or gallery photo in the Shubh Global Trade site.
---

1. Products and services: with Supabase connected, use the admin panel. For the fallback copy, edit `src/content/catalog-seed.ts`, then run `npm run seed:sql`.
2. Clients: edit `src/content/clients.ts` and put the original logo in `public/images/clients`. Set `width` and `height` to the file's real size and tune `scale` so it looks the same weight as its neighbours.
3. Gallery: edit `src/content/projects.ts`. Captions state what was installed, nothing more.
4. Check every fact against `docs/source-facts.md`, then run `npm run check`.
