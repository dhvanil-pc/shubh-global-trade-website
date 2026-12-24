# Architecture

- Server Components by default. `"use client"` only in the smallest interactive piece.
- `src/app` routes stay thin: load data, set metadata, compose sections.
- Business settings: `src/config`. Typed content: `src/content`. Data access: `src/lib/catalog`. SEO helpers: `src/lib/seo`. Shared types: `src/types`. Validation schemas shared by browser and server: `src/schemas`.
- PascalCase component names, camelCase functions, kebab-case files and routes, `@/` imports.
- Handle unknown slugs, missing values and failed integrations explicitly.
- Files that read secrets import `server-only`. Only `src/config` reads `process.env`.
- Read `node_modules/next/dist/docs` before using a Next.js API you have not used in this project.
