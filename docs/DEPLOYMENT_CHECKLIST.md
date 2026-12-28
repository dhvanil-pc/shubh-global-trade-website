# Going online: checklist

The website is not hosted yet. This list takes it online, step by step. "Developer" is whoever looks after the code. "Owner" is the business owner. Tick a box only after you have seen the result in the last column.

The planned address is `https://shubhglobaltrade.com`, without "www".

## 1. Which host

Prices were read on the websites of the hosts on 28 December 2026. They are in US dollars, and tax can come on top.

| Host                                         | Price a month                               | For this website                                                                                                                                                                                                          |
| -------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Render**, plan `0.5c-512mb`, **Singapore** | $7, with 5 GB of traffic, then $0.15 per GB | **Recommended.** One server that is always on, so the limits on wrong passwords and on messages count correctly. A new version only gets visitors after it has answered, and going back is one button                     |
| Vercel Pro, Mumbai                           | $20, with $20 of use included               | Good, and nearest to the database (also Mumbai). Choose the region `bom1` yourself: the usual one is Washington. It costs more, and it can run several copies at once: each counts wrong passwords and messages by itself |
| Vercel Hobby                                 | $0                                          | **Not allowed.** The terms say: "You shall only use the Services under a Hobby plan for your personal or non-commercial use"                                                                                              |
| Render free plan                             | $0                                          | Not suitable: it stops after 15 minutes without a visitor, and the next one waits about a minute. Render itself says not to use it for a real website                                                                     |
| A small server of your own                   | not looked up                               | Only with a technician who installs updates every month, for as long as the website exists                                                                                                                                |

Render has no place in India. Singapore is its nearest one. That is fine here: visitors get pages from a copy that the server keeps, and the panel was measured with a database that is 80 milliseconds away (`docs/performance.md`).

## 2. Before

| Done | Who       | What                                                                                                                                                                       | How to see that it worked                                  |
| ---- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [ ]  | Owner     | Answer the open questions in `docs/questions-for-owner.md`, above all the ISO certificate, the right email address and the "500+ clients"                                  | No question is open that is shown on the website           |
| [ ]  | Owner     | Own the accounts yourself: domain, host, Supabase, Resend, GitHub (`docs/CLIENT_HANDOVER.md`)                                                                              | You can sign in to each one with your own email address    |
| [ ]  | Owner     | Make the GitHub repository private: **Settings > General > Change visibility**. It is public now, and the address of the panel is in the code                              | GitHub shows "Private" beside the name                     |
| [ ]  | Developer | Make a backup (`docs/BACKUP_AND_RESTORE.md`)                                                                                                                               | The two checks there are done                              |
| [ ]  | Developer | Run `npm ci`, `npm run check` and `npm run test:e2e` on the version that goes online                                                                                       | No failed test                                             |
| [ ]  | Developer | Write down all DNS records of the domain, above all **MX** (email) and TXT. Take a screenshot                                                                              | The list is saved. Without the MX records your email stops |
| [ ]  | Developer | Lower the TTL of the address records of the domain to 300 seconds, one day before                                                                                          | The provider shows 300                                     |
| [ ]  | Developer | Resend: **Domains > Add domain**, then add the records it shows (SPF and DKIM). Add only what it shows. Never delete or replace a record you already have for normal email | Resend says **Verified**                                   |
| [ ]  | Developer | Add a DMARC record if there is none: name `_dmarc`, type TXT, value `v=DMARC1; p=none;`                                                                                    | A test email lands in the inbox, not in spam               |
| [ ]  | Developer | Supabase, **Authentication > Sign In / Providers**: "Allow new users to sign up" is off                                                                                    | The switch is off                                          |
| [ ]  | Owner     | Supabase, GitHub, Resend, the host and the domain: turn on two-step login                                                                                                  | Each asks for a code when you sign in                      |

## 3. The settings of the host (Render)

**New > Web Service**, choose the repository, then:

| Setting           | Value                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Language          | Node                                                                                                                      |
| Branch            | `main`                                                                                                                    |
| Region            | Singapore. It cannot be changed later                                                                                     |
| Build command     | `npm ci --include=dev && npm run build`                                                                                   |
| Start command     | `node_modules/.bin/next start`. Not `npm start`: npm stops at once and leaves no time for a request that is still running |
| Plan              | `0.5c-512mb` (Starter), one instance                                                                                      |
| Health check path | `/robots.txt`. It answers without the database, so a problem at Supabase never restarts the website for nothing           |
| Auto-deploy       | Off. Then nothing goes online by accident                                                                                 |

`--include=dev` matters: the tools that build the website are among the "dev" packages, and a host that leaves them out stops with "Cannot find module '@tailwindcss/turbopack'". Do not remove them again after the build (`npm prune`), see section 7.

The values, under **Environment**. Copy them **without quotation marks**. Set all of them **before the first build**, and build again after every change.

| Name                                 | Value                                                           | If it is missing or wrong                                                                                                                                       |
| ------------------------------------ | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_VERSION`                       | `24`                                                            | The host takes its newest one. 22, 24 and 26 were tried and work. 20 is too old for the Supabase package                                                        |
| `NEXT_PUBLIC_SITE_URL`               | `https://shubhglobaltrade.com`                                  | Missing: this same address is used. Without `https://` or with quotation marks: the build stops with "Invalid URL"                                              |
| `SUPABASE_URL`                       | from Supabase, **Project Settings > API Keys**                  | **The website looks normal but shows the saved copy**, and the panel says "not set up yet". A line in the log that starts with `[settings]` names the mistake   |
| `SUPABASE_PUBLISHABLE_KEY`           | the same page. Never the secret key                             | The same. A secret key is refused, and the log says so                                                                                                          |
| `RESEND_API_KEY`                     | from Resend, **API Keys**, with "Sending access"                | No email for an enquiry. It is still stored in the panel                                                                                                        |
| `INQUIRY_EMAIL_FROM`                 | `Shubh Global Trade <website@your-domain>`                      | The same. The log says "[email] Not set up" for each enquiry                                                                                                    |
| `GEMINI_API_KEY`                     | optional                                                        | "Write with AI" does not show                                                                                                                                   |
| `VISITOR_IP_HEADER`                  | `cf-connecting-ip` on Render, empty on Vercel                   | Empty on Render: a visitor could get around the limits. A name the host does not send: all visitors share one limit, and after 5 messages everybody has to wait |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | a random key: `openssl rand -base64 32`. Keep the same for good | A form that was open in a browser while a new version went online cannot be sent any more until the page is loaded again                                        |

## 4. Going online

| Done | Who       | What                                                                                                                                                                          | How to see that it worked                                                              |
| ---- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [ ]  | Developer | Deploy, and open the temporary address of the host                                                                                                                            | The website opens. The log has no line that starts with `[content]` or `[settings]`    |
| [ ]  | Developer | Prove that it reads the **database** and not the saved copy: change one word of a question in the panel, look at `/faqs`, change it back                                      | The new word shows at once                                                             |
| [ ]  | Developer | Add the domain at the host, also "www". The address without "www" is the main one, "www" sends people on to it                                                                | The host shows both as verified, with a certificate                                    |
| [ ]  | Developer | Change **only** the address records of the domain (A, or ALIAS, for the name itself, and CNAME for "www") to what the host shows. Remove an old AAAA record. Leave MX and TXT | `https://shubhglobaltrade.com` shows the new website, with a lock. It can take an hour |
| [ ]  | Owner     | Send an email to your business address from another account, and answer it                                                                                                    | Both arrive                                                                            |
| [ ]  | Developer | Open `http://`, `https://www.` and an old product address such as `/product/industrial-ro`                                                                                    | All end on the right page of `https://shubhglobaltrade.com`                            |

Keep the old website for two weeks at its old host, so you can go back. It needs a working `https`: browsers remember for a year that this address has it.

## 5. Right after, on the live website

| Done | Who       | What                                                                                                                                          | How to see that it worked                                                                            |
| ---- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [ ]  | Owner     | Send one enquiry from your own phone, on mobile data                                                                                          | It says "Your message was sent", it is on **Enquiries**, and the email arrives                       |
| [ ]  | Owner     | Press Call and WhatsApp on the phone                                                                                                          | Your number opens                                                                                    |
| [ ]  | Developer | Sign in on the live panel, add a hidden project with a photo, look at it, delete it                                                           | The photo shows. Signing out leads to the login page                                                 |
| [ ]  | Developer | Open a page of the panel in a private window                                                                                                  | The login page opens                                                                                 |
| [ ]  | Developer | Look at the picture of a product in the browser's Network list                                                                                | It is a few KB in the size of the screen, not more than 100 KB (section 7)                           |
| [ ]  | Developer | Google Search Console and Bing: add the website, put the codes under **SEO Settings > Website**, send in `/sitemap.xml` (`docs/SEO_AUDIT.md`) | The sitemap says "Success"                                                                           |
| [ ]  | Developer | Set up the watching (section 6)                                                                                                               | A test alarm arrives                                                                                 |
| [ ]  | Developer | Read the log of the host after one day                                                                                                        | No line that starts with `[content]`, `[settings]`, `[visitor]`, `[inquiry]`, `[email]` or `[admin]` |
| [ ]  | Developer | Raise the TTL of the domain again, to 3600                                                                                                    | The provider shows 3600                                                                              |

## 6. What to watch

Free is enough. No extra package is needed.

| What                          | How                                                                                                                                                                                               | When it alarms                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Is the website there?         | A free uptime service that opens the homepage every 5 minutes and looks for "Shubh Global Trade" in it. This also keeps the free database awake, because the website then asks it for its content | Look at the status page of the host, then at its log                                                         |
| Did a new version fail?       | Render: **Notifications**, send failures by email                                                                                                                                                 | The old version stays online. Read the build log                                                             |
| Errors                        | The log of the host, once a week. Render keeps it for 7 days                                                                                                                                      | See the table below                                                                                          |
| Do the emails go out?         | Resend: **Emails**. The free plan sends 100 a day and 3,000 a month, and every receiver counts                                                                                                    | "Bounced" or "429" there. The enquiries are safe in the panel                                                |
| Is the database near a limit? | Supabase: **Usage**, once a month                                                                                                                                                                 | Supabase also sends an email. It pauses a free project after 7 days with little use, and warns a week before |

What the lines in the log mean. They hold no name, number or message of a visitor.

| Line starts with                                  | It means                                                                                                                                                                                | Do this                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `[settings]`                                      | A Supabase value is missing or wrong. The line names which one, never its value. If it says "secret key": make a new secret key in Supabase at once too, because the old one was copied | Correct it, build again                                                     |
| `[content] Supabase is not configured`            | Visitors see the saved copy. Without a `[settings]` line beside it, both Supabase values are missing                                                                                    | Fill them in, build again                                                   |
| `[content] Supabase could not be read`            | The database did not answer. Visitors see the last answer or the saved copy                                                                                                             | Is the project paused? Open Supabase and press **Resume project**           |
| `[inquiry] The enquiry was not stored`            | The database refused an enquiry. It was sent by email instead, if Resend works                                                                                                          | Read the reason in the same line                                            |
| `[email] The provider did not accept the message` | `401`: wrong key. `403` or `422`: the sender is not on a verified domain. `429`: the limit is reached                                                                                   | Correct it in Resend or in the settings                                     |
| `[email] Not set up`                              | An enquiry was stored, but `RESEND_API_KEY` or `INQUIRY_EMAIL_FROM` is missing                                                                                                          | Fill in both                                                                |
| `[visitor]`                                       | A visitor came without the header named in `VISITOR_IP_HEADER`                                                                                                                          | If it comes often, correct that name                                        |
| `[admin]`                                         | Something in the panel was not saved or not read, or the login service did not answer                                                                                                   | Read the reason in the same line                                            |
| `Failed to find Server Action`                    | Somebody had an old page open while a new version went online                                                                                                                           | Nothing. If there are many: `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` is missing |

## 7. Good to know for the developer

- **Pictures.** `npm prune --omit=dev` after the build removes the program that makes pictures small (`sharp`). Nothing warns you: the website then sends the full pictures (135 KB instead of 6 KB for one card).
- **Memory.** Building took 1.2 to 1.4 GB, so on a small server of your own, build elsewhere. The running website stayed under 424 MB in a limit of 512 MB, while it made 150 pictures (12 at once) and answered 320 pages (20 at once, the slowest in 0.7 seconds). This was measured on 28 December 2026 on a test computer, not at the host.
- **One server only.** The limits on wrong passwords and messages and the saved answers of the database are kept on the server itself. With two, each counts alone, and a change in the panel shows on the other one after up to 5 minutes.
- **A server of your own behind Nginx.** It must pass on the real name: `proxy_set_header Host $host;` and `proxy_set_header X-Forwarded-Proto $scheme;`. Without the name, every form and the login fail.
- **Packages.** On 28 December 2026 `npm audit` found no known problem. `npm outdated` lists only small updates (`@hookform/resolvers`, `@playwright/test`, `tailwindcss`) and one large one that can wait (TypeScript 7). Two warnings about `eslint` during `npm ci` are harmless.

## 8. Going back

| What is wrong                                    | Do this                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The new version has a mistake                    | Render: open the service, **Deploys**, press **Rollback** beside the last good version, then **Rollback to this deploy**. Render keeps the last 5. It uses the old values of **Environment** too, and turns automatic deploys off: turn them on again under **Settings** after the mistake is corrected. The content and the enquiries stay as they are, because they are in the database |
| A wrong value in **Environment**                 | Correct it, then **Save, rebuild, and deploy**                                                                                                                                                                                                                                                                                                                                            |
| The new host does not work at all                | Put the old address records of the domain back (from the screenshot in section 2). With a TTL of 300 this takes a few minutes for most visitors                                                                                                                                                                                                                                           |
| Somebody changed or deleted content in the panel | `docs/BACKUP_AND_RESTORE.md`                                                                                                                                                                                                                                                                                                                                                              |

Changes to the database are not part of a release. Should a later version bring a new SQL file, make a backup first and write the way back into that file.
