# Architecture

- Server Components by default. `"use client"` only in the smallest interactive piece.
- `src/app` routes stay thin: load data, set metadata, compose sections.
- Business settings: `src/config`. Page texts and the saved copy of the content: `src/content`. Data access: `src/lib/catalog` (products, services) and `src/lib/site` (settings, projects, clients, FAQs, search texts), both through `createCachedReader`. Admin reads: `src/lib/admin/queries.ts`; admin saves: the `*-actions.ts` files beside it. SEO helpers: `src/lib/seo`. Shared types: `src/types`. Validation schemas shared by browser and server: `src/schemas`.
- PascalCase component names, camelCase functions, kebab-case files and routes, `@/` imports.
- Handle unknown slugs, missing values and failed integrations explicitly.
- Files that read secrets import `server-only`. Only `src/config` reads `process.env`.
- Read `node_modules/next/dist/docs` before using a Next.js API you have not used in this project.
- Page changes must feel instant. Links on the public site use `<Link prefetch>`, because pages that read the catalogue are not loaded ahead otherwise. In the admin panel the menu does the same and other links use `AdminLink`, which loads a page when the pointer reaches it; every save must call `updateTag`, because that also clears pages loaded ahead. Content saves clear `CONTENT_TAG`; enquiry changes clear only `enquiries`, so the visitors' copy is kept. `force-dynamic` stands once, in the `(site)` layout.
- Business details never come from code or `.env`: use `getSettings()`. A browser component gets them as props.
- Form rules load when a form is used: `rulesFrom(() => import("@/schemas/..."))`, never `zodResolver(schema)` in a component. From `@/schemas` a browser component imports types only.
- Lists that can grow without limit (enquiries) are paged in the database. Lists in the panel ask only for the columns they show.
- "Write with AI": `src/lib/ai/service.ts` is the only file that talks to Gemini, `src/lib/ai/instructions.ts` holds what the AI is told and the check for invented numbers and promises, `writeText` joins them. It returns a suggestion and saves nothing. No AI package.
- No new package for something HTML does: dialogs are `<dialog>`, accordions `<details>`, the switch is a button with `role="switch"`. Measured results and how to repeat them: `docs/performance.md`.
