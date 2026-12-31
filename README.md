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

`npm run fast` does the last two commands in one step. To change code and see it live, use `npm run dev` instead. That one is always slower, because it prepares each page when you open it.

Without any setup you will see all pages with the saved content, the forms will ask visitors to call, and `/sgtadmin` will show a setup message. This is expected.

## 2. The settings file

Private settings live in `.env.local`. On a new computer, copy `.env.example`, name the copy `.env.local` and fill it in. It holds the address of the website, the connection to Supabase (section 3), the connection to Resend (section 4) and the key for writing with AI (section 5).

After changing this file, stop the website and run `npm run fast` again. Never share `.env.local` or put it in a public place.

Phone numbers, address, opening hours, WhatsApp and social links are not in this file. Change them in the admin panel, under **Website Settings**.

## 3. Connect Supabase (content, enquiries, admin panel)

The live website is already connected. These steps are only for a new, empty project. Do them in order.

1. Create a free account and a new project at [supabase.com](https://supabase.com). Choose the region closest to your visitors (Mumbai). Keep the database password somewhere safe.
2. In the project, open **SQL Editor**. For each file below: open it from the `supabase` folder, copy everything, paste it into a new query and press **Run**.
   1. `1_schema.sql` makes the tables, the search, the Dashboard figures and the access rules.
   2. `2_storage.sql` makes the photo storage.
   3. `3_seed.sql` adds the current products, services, projects, clients, questions and business details.
3. Open **Authentication > Users > Add user > Create new user**. Enter the owner's email and a strong password, and tick **Auto Confirm User**.
4. Open `4_make_admin.sql`, change `owner@example.com` to that same email, and run it in the SQL Editor. A login has no rights until you do this.
5. Open **Authentication > Sign In / Providers** and turn off **Allow new users to sign up**. Nobody else needs an account. (Even if someone signs up, they cannot see or change anything.)
6. Open **Project Settings > API Keys**. Copy the **Project URL** and the **publishable key** into `.env.local`:

   ```
   SUPABASE_URL="https://your-project.supabase.co"
   SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
   ```

   Do not use the **secret** or **service_role** key. This website never needs it.

7. Run `npm run fast`, then sign in at <http://localhost:3000/sgtadmin>.

Menu names in Supabase change from time to time. If a name differs, look for the closest match.

### Using the admin panel (SGT Admin)

| Page                 | What you do there                                                                                                                                                                                                                                                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard**        | New enquiries with Call, WhatsApp and **Mark as Contacted**, enquiries of the last 30 days, what people ask for most, what is on the website and what was changed lately. **Help** at the bottom has short steps                                                                                                                                           |
| **Products**         | Add, change, hide or delete products. The first three also show on the homepage. The arrow in the menu opens **Product Range**: the sizes and models of each product                                                                                                                                                                                       |
| **Categories**       | Keep similar products together on the Products page. **Manage products** decides what is in a category                                                                                                                                                                                                                                                     |
| **Services**         | The same as Products, for your services                                                                                                                                                                                                                                                                                                                    |
| **Enquiries**        | Every message from the forms. Search, choose a status or dates, and press a row to open it at the side: call, WhatsApp or email the person, change the status, plan a follow-up, write notes that only you can see. **Export CSV** gives a file for Excel                                                                                                  |
| **Blog**             | Short guides for visitors and for Google. A **Draft** is only seen by you, **Live** is on the website, and **Scheduled** goes live by itself on the day and time you choose. Buttons above the text add headings, lists, tables, boxes, photos and links. **Preview** shows the saved article as visitors will see it, and **Categories** holds its groups |
| **Our Work**         | Photos of finished work, as pictures or as a list. **Show on the homepage too** puts one on the homepage (the first 7)                                                                                                                                                                                                                                     |
| **Clients**          | Names and logos. Five stand in a row on a computer, two on a phone                                                                                                                                                                                                                                                                                         |
| **FAQs**             | The questions and answers on the FAQs page and the homepage                                                                                                                                                                                                                                                                                                |
| **Website Settings** | Business name, company logo, phone numbers, email, WhatsApp, address, map, opening hours and social links. Every page follows. **Admin Menu Preferences** shows or hides the menus of the panel                                                                                                                                                            |
| **SEO Settings**     | The words Google shows for each page, product, service and blog post, with a preview and advice on the length, the picture beside a shared link, and the codes of Google Search Console and Bing                                                                                                                                                           |
| **Admin Profile**    | Your name, your password and signing out                                                                                                                                                                                                                                                                                                                   |

- A login ends after 8 hours without use, and after 3 days in any case. Then sign in again.
- After 5 wrong passwords, wait 15 minutes.
- The switch shows or hides an item at once. **Hidden** items cannot be seen by visitors. **Change order** decides what comes first: drag an item, or use the arrows.
- To remove something for a while, hide it. **Delete** is at the bottom of an item's page and cannot be undone.
- Photos: JPEG, PNG, WebP or AVIF. Large ones are made smaller and turned into WebP for you. A photo that nothing uses any more is removed from the storage.
- **Live Preview** beside a form shows what visitors will see. Nothing changes on the website until you save.
- **Write with AI** suggests texts. You tick what you want to use, read it, and save.
- Changes made directly in the Supabase dashboard can take up to 5 minutes to appear.

The texts around these items (headings, the About page, the privacy page) are in `src/content/home.ts` and `pages.ts`.

## 4. Connect Resend (an email for every enquiry)

Enquiries are stored in the admin panel, also without this step. With it, each one is sent to your inbox too.

1. Create an account at [resend.com](https://resend.com).
2. Open **Domains**, add your domain and add the DNS records it shows at your domain provider. Wait until it says **Verified**.
3. Open **API Keys** and create a key with **Sending access**.
4. Fill in `.env.local`:

   ```
   RESEND_API_KEY="re_..."
   INQUIRY_EMAIL_FROM="Shubh Global Trade <website@your-verified-domain.com>"
   ```

5. In the admin panel, open **Website Settings** and write who gets the enquiries under **Contact Details**, with **Add email**, up to 3. With none added, they go to the business email address.
6. Run `npm run fast`, then send yourself one test message from the Contact page.

If neither Supabase nor Resend is connected, the forms tell visitors that the message was not sent and offer the phone number and WhatsApp.

## 5. Write texts with AI (optional, free)

Products, services and questions have a button **Write with AI**. You write a few words in English, Hindi or Gujarati, and Google Gemini fills in the English text. You read it, correct it and save. Nothing is saved or shown to visitors before that, and **Undo** brings your old text back.

1. Sign in at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) with a Google account and press **Create API key**. Add no payment card, then it stays free.
2. Put the key in `.env.local`: `GEMINI_API_KEY="..."`
3. Run `npm run fast`. A new key can take a minute to work.

Good to know:

- On the free plan Google uses the texts to improve its products, and people at Google may read them. So only the texts of the form are sent. Enquiries are never sent, and a text with a mobile number or an email address is refused. Do not write names of customers in the box.
- The AI is told to use only what you wrote. If it still adds a number or a word such as "warranty", the message names it. Read every text before you save it.
- The free plan has a limit per day, shown at [aistudio.google.com/rate-limit](https://aistudio.google.com/rate-limit). When it is reached, the panel says so. Try again the next day, or write the text yourself.
- Without a key the button does not show.

## 6. When Supabase cannot be reached

The website keeps a saved copy of the original content in `src/content` (`catalog-seed.ts`, `projects.ts`, `clients.ts`, `faqs.ts`, `site-settings.ts` and `page-meta.ts`).

Blog posts have no saved copy: they stand in the database only. While it is away, visitors see the copy the website still has, and after a restart a short sentence with a link to the questions page.

| Situation                                                              | What visitors see                                                           |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Supabase not set up                                                    | The saved copy                                                              |
| Supabase working                                                       | Only what is in the database, even if the list is short or empty            |
| Supabase down, website already running                                 | The last answer from the database, for as long as the server still holds it |
| Supabase down and no earlier answer held (for example after a restart) | The saved copy                                                              |

Limits to know about:

- The saved copy does not follow your admin changes. During an outage after a restart, an item you unpublished could appear again, and new items will be missing (their pages show "temporarily unavailable").
- If you change your range or your phone number for good, ask a developer to update these files too.
- Each time the saved copy is used, a line is written to the server log.
- An enquiry sent during an outage still reaches you if Resend is connected. If neither works, the visitor is told that it was not sent.

## 7. Put it online, and look after it

- [docs/DEPLOYMENT_CHECKLIST.md](docs/DEPLOYMENT_CHECKLIST.md): which host, its settings, the domain, what to check, and the way back.
- [docs/BACKUP_AND_RESTORE.md](docs/BACKUP_AND_RESTORE.md): a copy of the database and the photos every month, and how to put it back.
- [docs/CLIENT_HANDOVER.md](docs/CLIENT_HANDOVER.md): for the owner: accounts, costs, what to do each day and month, and what to do when something is wrong.

## 8. For developers

| Command                           | What it does                                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm run fast`                    | The real, fast website: builds it, then starts it. Use this to look at the site or work in the admin panel    |
| `npm run dev`                     | Development server, only for changing the code. Always slower, because it prepares each page when you open it |
| `npm run check`                   | Lint, types, production build, unit tests                                                                     |
| `npx playwright install chromium` | One-time browser download for the tests                                                                       |
| `npm run test:e2e`                | Browser tests against the last build. Uses stand-ins, never real email or a real database                     |
| `npm run seed:sql`                | Rebuilds `supabase/3_seed.sql` from the saved copy in `src/content`                                           |

```
src/app          Pages. (site) is public, admin is the panel
src/components   ui (basic parts), shared, layout, home, catalog, forms, admin
src/config       site.ts (website address), server-settings.ts (private keys), routes, navigation
src/content      Page texts, and the saved copy of everything the admin panel can change
src/lib          catalog, site (settings, projects, clients, FAQs), blog, admin (reads and saves), auth, email, inquiry, seo, supabase
src/schemas      Rules for every form, shared by browser and server
supabase         SQL files, numbered in the order to run them
docs             Going online, backup, handover, verified facts, redesign and SEO plan, performance, open questions for the owner
.claude          Agents, rules and skills for working on this project with Claude Code
```

Notes

- Admin access is checked three times: the page (`requireAdmin`) or action (`admitAdmin`), the database rules, and the storage rules. `src/proxy.ts` refreshes the login and sends people without one to the login page, but it is not the check.
- The panel is at `/sgtadmin`; `/admin` answers 404. The address is kept out of robots.txt, the sitemap and everything a visitor receives (`src/config/admin.ts` says how). That is privacy, not protection.
- `private.is_admin()` in the database also asks whether the login is still open, so a copied login stops working at once after signing out.
- Login tries are counted in memory (`src/lib/auth/login-limit.ts`), separately on each server. Supabase has a limit of its own behind it.
- **When the website goes online, set `VISITOR_IP_HEADER`** (`.env.example` says how). These limits count per visitor address, and without it a visitor can make up a new address for every try on some hosts. Wrong passwords for one email address stop after 30 tries in 15 minutes in any case.
- Pages of the panel run only their own scripts: `src/proxy.ts` gives each answer a new number (nonce) and the browser refuses every other script.
- Spam protection is a hidden field, a minimum typing time and a limit of 5 messages per visitor in 10 minutes. That limit is kept in memory, so it is counted separately on each server. The database itself accepts at most 100 enquiries per hour.
- Visitors can add an enquiry but never read one. The database allows only the form's own columns, so nobody can set a status or a note from outside.
- Public pages render on request with a cached database read, so a saved copy shown during an outage is never stored as the real page.
- The font is Encode Sans (reduced to the weights and widths in use), under the SIL Open Font License. The licence is in `src/fonts`.
