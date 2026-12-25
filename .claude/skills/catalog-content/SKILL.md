---
name: catalog-content
description: Add or edit a product, service, client or gallery photo in the Shubh Global Trade site.
---

1. With Supabase connected, everything is changed in the admin panel. For the saved copy, edit the file in `src/content` (`catalog-seed.ts`, `projects.ts`, `clients.ts`, `faqs.ts`, `site-settings.ts`, `page-meta.ts`), then run `npm run seed:sql`.
2. Clients: the original logo, unaltered. In the saved copy, `width` and `height` are the file's real size; logos are sized by equal area automatically.
3. Projects: captions state what was installed, nothing more.
4. Check every fact against `docs/source-facts.md`, then run `npm run check`.
