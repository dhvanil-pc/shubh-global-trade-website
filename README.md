# Shubh Global Trade website

The public website and admin panel for Shubh Global Trade, Gandhinagar. Built with Next.js, TypeScript, Tailwind CSS, shadcn/ui, Supabase and Resend.

You can look at the whole website straight away. The admin panel and the inquiry emails start working once you connect Supabase and Resend.

## 1. See the website on your computer

1. Install **Node.js 22 or newer** from [nodejs.org](https://nodejs.org) (choose "LTS").
2. Unzip this folder and open it in a terminal. On Windows: open the folder, click the address bar, type `cmd` and press Enter.
3. Type these commands one at a time:

   ```
   npm install
   npm run build
   npm start
   ```

4. Open <http://localhost:3000>. Press Ctrl+C in the terminal to stop.

To change code and see it live, use `npm run dev` instead of the last two commands.

Without any setup you will see all pages with the saved product details, the forms will ask visitors to call, and `/admin` will show a setup message. This is expected.

## 2. The settings file

All settings live in `.env.local` (already created, git-ignored). Edit it directly.

- **Business details** (phone, WhatsApp, email, address, social links, website address) are filled in from the old website. Check them.
- **Supabase** is filled in. **Resend** is empty. Sections 3 and 4 explain them.

After changing this file, stop the website, run `npm run build`, then `npm start`.

Never share `.env.local` or put it in a public place.

## 3. Connect Supabase (products, services, admin panel)

Do these steps in order.

1. Create a free account and a new project at [supabase.com](https://supabase.com). Keep the database password somewhere safe.
2. In the project, open **SQL Editor**. For each file below: open it from the `supabase` folder, copy everything, paste it into a new query and press **Run**.
   1. `1_schema.sql` makes the tables and the access rules.
   2. `2_storage.sql` makes the photo storage.
   3. `3_seed.sql` adds the current products and services.
3. Open **Authentication > Users > Add user > Create new user**. Enter the owner's email and a strong password, and tick **Auto Confirm User**.
4. Open `4_make_admin.sql`, change `owner@example.com` to that same email, and run it in the SQL Editor. A login has no rights until you do this.
5. Open **Authentication > Sign In / Providers** and turn off **Allow new users to sign up**. Nobody else needs an account. (Even if someone signs up, they cannot edit anything.)
6. Open **Project Settings > API Keys**. Copy the **Project URL** and the **publishable key** (older projects call it the "anon" key) into `.env.local`:

   ```
   SUPABASE_URL="https://your-project.supabase.co"
   SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
   ```

   Do not use the **secret** or **service_role** key. This website never needs it.
7. Run `npm run build` and `npm start` again, then sign in at <http://localhost:3000/admin>.

Menu names in Supabase change from time to time. If a name differs, look for the closest match.

### Using the admin panel

- **Products** and **Services**: add, edit, publish, unpublish or delete. Changes appear on the website as soon as you save.
- **Draft** items are hidden from visitors. Two products are waiting as drafts: STP & ETP Maintenance and UV Water Purifiers. They were in the old website's code but not in its menu. Publish them if you still offer them.
- **Categories** group the products on the Products page.
- Photos: JPEG, PNG, WebP or AVIF, up to 5 MB.
- Changes made directly in the Supabase dashboard can take up to 5 minutes to appear.

Clients, project photos and page wording are in simple files in `src/content` (`clients.ts`, `projects.ts`, `home.ts`, `pages.ts`).

## 4. Connect Resend (inquiry emails)

1. Create an account at [resend.com](https://resend.com).
2. Open **Domains**, add your domain and add the DNS records it shows at your domain provider. Wait until it says **Verified**.
3. Open **API Keys** and create a key with **Sending access**.
4. Fill in `.env.local`:

   ```
   RESEND_API_KEY="re_..."
   INQUIRY_EMAIL_FROM="Shubh Global Trade <website@your-verified-domain.com>"
   INQUIRY_EMAIL_TO="the-inbox-you-read@example.com"
   ```

5. Build and start again, then send yourself one test message from the Contact page.

Until all three lines are filled in, the forms tell visitors that the message was not sent and offer the phone number and WhatsApp.

## 5. When Supabase cannot be reached

The website keeps a saved copy of the original products and services in `src/content/catalog-seed.ts`.

| Situation | What visitors see |
| --- | --- |
| Supabase not set up | The saved copy |
| Supabase working | Only what is in the database, even if the list is short or empty |
| Supabase down, website already running | The last answer from the database, for as long as the server still holds it |
| Supabase down and no earlier answer held (for example after a restart) | The saved copy |

Limits to know about:

- The saved copy does not follow your admin changes. During an outage after a restart, an item you unpublished could appear again, and new items will be missing (their pages show "temporarily unavailable").
- If you change your range for good, ask a developer to update `catalog-seed.ts` too.
- Each time the saved copy is used, a line starting with `[catalog]` is written to the server log.

## 6. For developers

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run check` | Lint, types, production build, unit tests |
| `npx playwright install chromium` | One-time browser download for the tests |
| `npm run test:e2e` | Browser tests against the last build. Uses stand-ins, never real email or a real database |
| `npm run seed:sql` | Rebuilds `supabase/3_seed.sql` from `src/content/catalog-seed.ts` |

```
src/app          Pages. (site) is public, admin is the panel
src/components   ui (shadcn), shared, layout, home, catalog, forms, admin
src/config       settings.ts (public details), server-settings.ts (private keys), routes, navigation
src/content      Typed wording, clients, project photos, saved catalogue
src/lib          catalog (data and fallback), admin, auth, email, inquiry, seo, supabase
src/schemas      Zod rules shared by browser and server
supabase         SQL files, numbered in the order to run them
docs             Verified facts, redesign plan, SEO plan, open questions for the owner
.claude          Agents, rules and skills for working on this project with Claude Code
```

Notes

- Admin access is checked three times: the page or action (`requireAdmin`), the database rules, and the storage rules. `src/proxy.ts` only refreshes the login.
- Spam protection is a hidden field, a minimum typing time and a limit of 5 messages per visitor in 10 minutes. The limit is kept in memory, so it is counted separately on each server and reads the visitor address from `x-forwarded-for`.
- Catalogue pages render on request with a cached database read, so a saved copy shown during an outage is never stored as the real page.
- The font is Encode Sans (reduced to the weights and widths in use), under the SIL Open Font License. The licence is in `src/fonts`.
