# Security review

28 December 2026. For the owner and the next developer. This file is public, so weak points that remain are named without details.

**Result: no way was found to get into the admin panel, to read an enquiry or to change the website without a login.** Everything was tried on copies on a test computer with a stand-in database and made-up people. The access rules of the database were tried in a separate local database. The live database was only read, never written to. The website was not online yet, so the hosting could not be tested.

## What protects the website

| What                      | How it is protected                                                                                                                                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Admin panel               | Every page, every action, the photo upload and the file for Excel check by themselves that an admin is signed in. The database checks it a second time and the photo storage a third time                                                                          |
| Signing in                | Every failed login gets the same words. After 5 wrong passwords there is a wait of 15 minutes. A login ends after 8 hours without use, after 3 days in any case, and at once when signing out. A new password asks for the current one and signs out other devices |
| Enquiries                 | A visitor can send one and never read one, not even their own. Only an admin can read, export or delete them. Nobody can change the words of a visitor or the history. They are never stored in a cache and never written to the server log                        |
| Forms                     | Every answer is checked again on the server: type, length, phone number and email address. 5 messages per visitor in 10 minutes, 60 an hour for the website, 100 an hour in the database. Bots are stopped by a hidden box and a minimum typing time               |
| Emails and the Excel file | What a visitor writes is shown as plain text. It cannot add a link, another receiver or a formula                                                                                                                                                                  |
| Photos                    | Only an admin can add or remove one. The content of the file is checked, not only its name. JPEG, PNG, WebP and AVIF up to 5 MB, no SVG. Every file gets a new, random name                                                                                        |
| Keys                      | They stay on the server. The website refuses to start its database connection with a secret key, because such a key skips every rule                                                                                                                               |
| Pages of the panel        | They run only their own scripts, cannot be shown inside another website, are never kept by the browser, and tell search engines to stay away                                                                                                                       |
| Google AI                 | Gets website texts only. A text with a phone number or an email address is refused                                                                                                                                                                                 |

## What was tested, and the result

| Test                                                                                                                                                                         | Result                                                                                                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All pages of the panel (27 addresses), opened in 3 ways as 5 kinds of stranger: no login, a login without rights, a forged one, an ended one, nonsense                       | Good                                                                                                                                                                                                                                                  |
| All 26 actions of the panel, called directly by the same 5 strangers, through the panel and through public pages                                                             | Good                                                                                                                                                                                                                                                  |
| Would the tests notice a missing check? 19 protections were taken out of a copy, the website was built again, and the tests had to fail                                      | Good, after the tests were improved. 17 were noticed. The other 2 make no difference, because a second check does the same: the frame around the pages (each page checks by itself) and deleting the login cookies (the Supabase library does it too) |
| Other spellings of the address, headers of the framework, other request types, requests from another website                                                                 | Good                                                                                                                                                                                                                                                  |
| Access rules: every table, the storage and every function, as a visitor, a stranger with a login, an admin with an ended login, an admin after 3 days, and a real admin      | Good                                                                                                                                                                                                                                                  |
| Signing out, two tabs, an ended login while typing, a new password with other devices signed in                                                                              | Good                                                                                                                                                                                                                                                  |
| Everything a visitor receives: 41 addresses in 4 forms, 44 script files, error pages. Searched for keys, private email addresses, the address of the panel and error details | One problem, fixed (below)                                                                                                                                                                                                                            |
| Forms with wrong types, line breaks, HTML, control characters, very long texts                                                                                               | One problem, fixed (below)                                                                                                                                                                                                                            |
| Security headers on 27 kinds of answers                                                                                                                                      | Good. Two answers without any content have none: the error for an address that is not valid at all, and the forwarding of old category links                                                                                                          |
| Server log after about 30 requests, most of them made to fail, with marked names, numbers, passwords and notes                                                               | Good. None of them was in the log                                                                                                                                                                                                                     |
| Known problems in the packages (`npm audit`)                                                                                                                                 | 0                                                                                                                                                                                                                                                     |
| Secrets in the whole history of the code (35 versions)                                                                                                                       | None. The live key and the project ID are not in it                                                                                                                                                                                                   |

### Security headers

| Header                    | Judgement                                                                                                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content-Security-Policy   | Right. In the panel each answer allows only its own scripts. The public pages allow scripts inside the page, because Next.js needs them there; they show only texts that the owner saved, and none as code |
| Framing                   | Refused everywhere (`frame-ancestors 'none'`). Only the Google map may be shown inside our pages                                                                                                           |
| Strict-Transport-Security | One year. Right for a new website. Do not add subdomains or the "preload" list before every subdomain is known to work with https                                                                          |
| Permissions-Policy        | Camera, microphone and location are off. The website uses none of them                                                                                                                                     |
| Referrer-Policy, nosniff  | Right. Another website never learns the full address of a page in the panel                                                                                                                                |
| X-Robots-Tag              | "noindex, nofollow" on every answer of the panel. robots.txt does not name the panel, because everybody can read that file                                                                                 |

## Found and fixed on 28 December 2026

First audit (commit `40cd592`):

| Problem                                                                                                                     | Fix                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| On some hosts a visitor could pretend to be somebody else for every try, and so escape the limits on passwords and messages | `VISITOR_IP_HEADER` names the header that the host writes itself. Another limit counts per email address |
| The memory of the limits could grow without end                                                                             | It has a fixed size                                                                                      |
| The panel allowed every script inside its pages                                                                             | Only the scripts of the page itself run, and other windows cannot reach into it                          |
| A login that ended, or a database that did not answer, threw away what was typed                                            | The form stays and says what to do                                                                       |

Second review, with fresh eyes:

| Problem                                                                                                                                                                                    | Fix                                                                                                                     | Proof                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| The address of the panel stood in a file that Next.js makes and everybody can open. This opened nothing, but the address should be private                                                 | The setting it is copied from (`matcher` in `src/proxy.ts`) names the public pages instead. Public pages are not slower | A test reads these files. It failed before                                                                    |
| A form accepted up to 6 MB from anyone, a leftover from when photos went through a form                                                                                                    | 1 MB, the usual limit of Next.js                                                                                        | A test sends 2 MB. It was accepted before                                                                     |
| The intruder test had two gaps: the page of one service was missing in its list, and the check of the frame around the pages hid a missing check in a page. All pages themselves were safe | The list is now compared with all pages of the finished website, and each page is also asked for without its frame      | The new test named the missing page, and now notices a check taken out of one page                            |
| In the Excel file, formulas that start with wide East Asian signs stayed formulas in some languages of Excel                                                                               | They become plain text too                                                                                              | A test with nine kinds of formulas                                                                            |
| With a wrong name in `VISITOR_IP_HEADER` all visitors share one limit: after five messages the form is closed for everyone, and nothing said why                                           | The server log names the setting once                                                                                   | Seen in the log                                                                                               |
| A wrong or missing setting for Supabase or for emails, and an outage of the login service, said little or nothing in the log. The website looks normal then                                | One line names the setting or the service, never its value                                                              | The website was started with six kinds of wrong settings and once with the login service down; each was named |
| `supabase/3_seed.sql` stopped with an error in a new, empty database, so the project could not be set up again from its files. The live database was never affected                        | Fixed in `scripts/generate-seed-sql.ts`, with a test                                                                    | All SQL files run in a new local database                                                                     |

## What remains

| What                                                                                                                                                            | How serious | Advice                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **The code is public on GitHub** (see below)                                                                                                                    | Medium      | Make it private before the handover                                                                                           |
| One password opens the panel. There is no second step such as a code on the phone                                                                               | Medium      | A long password that is used nowhere else, kept in a password manager. A second step can be added later, Supabase supports it |
| The limits are counted in the memory of one server. They start again after a restart, and count separately when there is more than one server                   | Low         | Fine for one server. Supabase and the database have limits of their own behind them                                           |
| Somebody with many addresses can use up the limits, so that for a while the form or the login asks to wait                                                      | Low         | Visitors then see the phone number and WhatsApp. The wait ends by itself after 15 minutes (login) or an hour (form)           |
| The list of email addresses that get enquiries is in a table that the website reads with its visitor key. No page shows it, and the key never leaves the server | Low         | Keep the key private although Supabase calls it "publishable"                                                                 |
| Enquiries are kept until somebody deletes them                                                                                                                  | Low         | Once a year, delete old enquiries that are no longer needed. The privacy policy promises correction and deletion on request   |
| How the live website behaves behind its host, and with the real login service of Supabase (the tests use a stand-in)                                            | Not tested  | After the first deployment follow the last list in this file                                                                  |

The rules in `supabase/1_schema.sql` and `2_storage.sql` did what they say in every test. No change to the database was made, and none is needed.

- The list of email addresses that get enquiries could only be separated fully with a second, stronger key on the server. That key would be the greater risk, so the advice is to leave it as it is.
- Worth deciding for a later version: a second step at the login (Supabase calls it MFA). It needs a change to the panel, not to the tables.

### The public code on GitHub

Anyone can read the repository now. It holds no password, no key and no customer data, in any version. But an outsider learns:

- the private address of the panel, and how every protection works;
- the open questions to the owner in `docs`, for example about certificates, figures and permissions for logos. A competitor or a customer should not read these;
- the name and work email address of a developer, in the list of changes;
- every old version of the texts, and this review.

**Advice: make it private before the handover.** On GitHub: Settings, General, at the bottom "Change repository visibility". It costs nothing, and hosting companies can still be connected to it. Copies that somebody made before stay with them. No key has to be changed because of it.

## What only the owner can set

| Where                                 | Setting                                             | Should be                                                                                                             |
| ------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Supabase, Authentication, sign-in     | Allow new users to sign up                          | **Off.** Nobody else needs an account. A stranger with one can still see and change nothing                           |
| Supabase, Authentication, email       | Require current password when changing              | **On.** The panel already sends it                                                                                    |
| Supabase, Authentication, email       | Require reauthentication when changing the password | **Off.** It sends a code by email that the panel does not ask for, so changing the password would fail                |
| Supabase, Authentication, email       | Minimum password length                             | 10 or more, as in the panel                                                                                           |
| Supabase, Authentication, email       | Leaked password protection                          | Only on the paid plan. Turn it on if the plan is ever changed. Until then choose a password that is used nowhere else |
| Hosting                               | `VISITOR_IP_HEADER`                                 | The header that the host writes itself. `.env.example` lists the usual ones                                           |
| Hosting                               | `SUPABASE_PUBLISHABLE_KEY`                          | Only the publishable key. Never the secret or service_role key                                                        |
| GitHub                                | Visibility                                          | Private                                                                                                               |
| GitHub, Supabase, host, domain, email | Two-step sign-in                                    | **On, everywhere.** Whoever gets into the email account of the owner can ask for new passwords for all the others     |

### After the website is online

1. Type a wrong password once, then the right one. You must get in.
2. Look at the server log. There must be no line that starts with `[visitor]`.
3. Open the website with `http://`. It must change to `https://` by itself.
4. Open the address of the panel in a private window. Only the login page may show.
5. Send one test message, find it in the panel, then delete it.

## For the next developer

- Rules: `.claude/rules/security.md`. Tests: `npx playwright test --project=site security` after `npm run build`.
- The tests use a stand-in database that allows everything, so they prove the website's own checks. Try changes to the access rules in a local Postgres or a separate Supabase project.
- If a password or a key was ever shown to somebody, make a new one at the service and enter it at the host. Then sign out everywhere by changing the admin password.
