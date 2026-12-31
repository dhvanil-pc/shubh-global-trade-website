# Security

- Every admin page calls `requireAdmin()`, which sends everyone else to the login page. Every admin server action and upload starts with `const admin = await admitAdmin(); if (!admin.ok) return admin;`, which answers in words: a redirect there threw away what was typed in the form. The proxy is a convenience redirect, not the check.
- The panel is at `/sgtadmin`; `/admin` stays a 404 without a redirect. Its address lives only in `src/config/admin.ts`, which no public page, script, robots.txt, sitemap or publicly readable table may contain. This is privacy, never a replacement for the checks.
- Every failed login gets the same words. Tries are limited in `src/lib/auth/login-limit.ts`, per address from `visitorAddress()`. Nothing else reads the address: a visitor can make up `x-forwarded-for`, so the host's own header is named in `VISITOR_IP_HEADER`. A login ends after 8 hours without use (cookie) and after 3 days (`private.is_admin()`), and at once when signing out.
- The panel has a stricter content security policy than the website: `src/proxy.ts` allows only scripts with the number of that answer. Never add an inline script to the panel.
- `tests/e2e/security.spec.ts` tries every page and action as an intruder. A new admin page or route handler is added to its list; new actions are found by themselves. A route handler that changes something also refuses requests from other websites (`isFromThisSite`).
- Row level security is the last line of defence; do not use the service role key in the app.
- No Supabase means a setup screen, never an open admin.
- Form handlers validate again on the server and never report success unless the enquiry was stored in the database or the email service accepted it.
- Visitors may only insert an enquiry, and only the columns of the form. Enquiries hold personal details: never log them, never cache them, never show them outside the admin panel. Notes and history (`enquiry_notes`, `enquiry_events`) are for admins only; the history is written by database triggers, so nobody can add or change a line. The export file is for admins only, is never cached and leaves the notes out.
- The AI (Google Gemini, free plan) may read and keep what it is sent. Only the website texts listed in `requestSchema` of `src/lib/admin/ai-actions.ts` go to it, never anything about an enquiry or a visitor. It is called from the server only, and its texts are never logged.
- A new table gets row level security and explicit grants in the same migration, and the same SQL goes into `supabase/1_schema.sql`.
- Changing the password asks for the current one first and signs out other devices.
- Visitors read a blog post only when it is published and its date has come. The rule of the table decides this, not the page, so a draft or a scheduled post cannot be read through the interface of Supabase either. The same holds for the old address of a post that is not live (`blog_redirects`), a table only the database itself writes.
- The preview of a post (`/sgtadmin/preview/[id]`, in the route group `(preview)`) stands outside the frame of the panel but behind the same login: it reads through `findPost()`, which calls `requireAdmin()`.
