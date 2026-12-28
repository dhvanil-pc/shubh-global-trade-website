# Performance report

28 December 2026. For the owner and the next developer. How to measure again and what was done before this day: `docs/performance.md`.

## In short

- The website was already fast at the start. Every public page scores 99 or 100 for speed on a phone, the main picture is there within 2.1 seconds on slow 4G, and nothing moves while a page loads.
- Two problems were found and fixed. Both show only when several things happen at the same moment.
- Large lists in the panel, many visitors at once and an outage of the database were tested. All of them hold.
- No database index is needed now. Nothing in any database was changed.
- The website is not online yet. All figures come from a test computer. The real distance to the database and to visitors can only be measured after it goes live.

## How it was measured

- The built website (`next build`, `next start`) on one Linux machine with 4 processor cores. The content is the content that ships with the site.
- A stand-in for the database that waits 80 ms with every answer. No real database, email service or enquiry was used.
- Public pages: Lighthouse, a phone on slow 4G (3 runs, middle value) and a computer (1 run).
- Panel: pages opened and clicked in a browser, 5 times each, middle value.
- Other work ran on the same machine during some measurements. Times then varied by up to 2 times, so a time is called better only when it was better every time. Numbers of requests and sizes do not vary.

## Start figures (version 40cd592)

Phone:

| Page            | Speed score | Server answers | First words | Main picture or text | Blocked | Moves | Scripts | Pictures | Everything | Requests |
| --------------- | ----------- | -------------- | ----------- | -------------------- | ------- | ----- | ------- | -------- | ---------- | -------- |
| Homepage        | 99          | 16 ms          | 1.06 s      | 2.11 s               | 52 ms   | 0     | 196 KB  | 220 KB   | 578 KB     | 26       |
| Products        | 100         | 8 ms           | 0.91 s      | 1.66 s               | 52 ms   | 0     | 177 KB  | 162 KB   | 523 KB     | 26       |
| One product     | 99          | 11 ms          | 0.91 s      | 1.66 s               | 74 ms   | 0     | 200 KB  | 96 KB    | 495 KB     | 31       |
| Services        | 100         | 8 ms           | 0.91 s      | 1.66 s               | 52 ms   | 0     | 177 KB  | 153 KB   | 509 KB     | 26       |
| One service     | 100         | 9 ms           | 0.91 s      | 1.65 s               | 54 ms   | 0     | 199 KB  | 60 KB    | 453 KB     | 29       |
| Projects        | 100         | 7 ms           | 0.91 s      | 1.36 s               | 51 ms   | 0     | 177 KB  | 152 KB   | 495 KB     | 30       |
| About           | 99          | 8 ms           | 0.91 s      | 2.03 s               | 54 ms   | 0     | 173 KB  | 126 KB   | 470 KB     | 30       |
| Contact         | 100         | 8 ms           | 0.91 s      | 0.91 s               | 50 ms   | 0     | 196 KB  | 25 KB    | 388 KB     | 23       |
| FAQs            | 100         | 10 ms          | 0.91 s      | 1.51 s               | 52 ms   | 0     | 175 KB  | 47 KB    | 395 KB     | 21       |
| Request a quote | 100         | 7 ms           | 0.91 s      | 0.91 s               | 57 ms   | 0     | 196 KB  | 25 KB    | 383 KB     | 21       |

Computer:

| Page            | Speed score | Server answers | First words | Main picture or text | Blocked | Moves | Scripts | Pictures | Everything | Requests |
| --------------- | ----------- | -------------- | ----------- | -------------------- | ------- | ----- | ------- | -------- | ---------- | -------- |
| Homepage        | 100         | 22 ms          | 0.29 s      | 0.57 s               | 0 ms    | 0     | 204 KB  | 292 KB   | 713 KB     | 42       |
| Products        | 100         | 10 ms          | 0.25 s      | 0.39 s               | 0 ms    | 0     | 208 KB  | 156 KB   | 597 KB     | 40       |
| One product     | 100         | 12 ms          | 0.25 s      | 0.39 s               | 0 ms    | 0     | 208 KB  | 121 KB   | 576 KB     | 42       |
| Services        | 100         | 9 ms           | 0.25 s      | 0.39 s               | 0 ms    | 0     | 207 KB  | 147 KB   | 591 KB     | 42       |
| One service     | 100         | 9 ms           | 0.25 s      | 0.39 s               | 0 ms    | 0     | 207 KB  | 70 KB    | 519 KB     | 40       |
| Projects        | 100         | 8 ms           | 0.25 s      | 0.39 s               | 0 ms    | 0     | 204 KB  | 164 KB   | 589 KB     | 43       |
| About           | 100         | 8 ms           | 0.25 s      | 0.41 s               | 0 ms    | 0     | 204 KB  | 107 KB   | 532 KB     | 44       |
| Contact         | 100         | 8 ms           | 0.25 s      | 0.51 s               | 0 ms    | 0     | 204 KB  | 35 KB    | 460 KB     | 36       |
| FAQs            | 100         | 9 ms           | 0.25 s      | 0.35 s               | 0 ms    | 0     | 206 KB  | 31 KB    | 473 KB     | 37       |
| Request a quote | 100         | 8 ms           | 0.25 s      | 0.25 s               | 0 ms    | 0     | 204 KB  | 14 KB    | 439 KB     | 35       |

Panel, database at 80 ms. "Database" is the number of questions; they are asked side by side, so a page waits for about one trip.

| Page             | Server answers | Page complete | Database | Scripts | Click from the menu |
| ---------------- | -------------- | ------------- | -------- | ------- | ------------------- |
| Dashboard        | 106 ms         | 111 ms        | 3        | 176 KB  | not measured        |
| Enquiries        | 118 ms         | 121 ms        | 6        | 189 KB  | 134 ms              |
| One enquiry      | 99 ms          | 101 ms        | 3        | 182 KB  | not measured        |
| Products         | 98 ms          | 100 ms        | 4        | 185 KB  | 103 ms              |
| Edit a product   | 95 ms          | 98 ms         | 5        | 257 KB  | not measured        |
| Add a product    | 99 ms          | 101 ms        | 5        | 223 KB  | not measured        |
| Product Range    | 95 ms          | 97 ms         | 4        | 186 KB  | not measured        |
| Categories       | 94 ms          | 96 ms         | 4        | 237 KB  | 103 ms              |
| Services         | 94 ms          | 95 ms         | 3        | 185 KB  | 103 ms              |
| Projects         | 94 ms          | 96 ms         | 3        | 208 KB  | 102 ms              |
| Clients          | 94 ms          | 95 ms         | 3        | 185 KB  | 102 ms              |
| FAQs             | 94 ms          | 96 ms         | 3        | 185 KB  | 102 ms              |
| Website Settings | 95 ms          | 97 ms         | 3        | 203 KB  | 103 ms              |
| SEO Settings     | 95 ms          | 97 ms         | 6        | 212 KB  | 103 ms              |
| Admin Profile    | 93 ms          | 95 ms         | 2        | 194 KB  | not measured        |

## Final before and after

<!-- FINAL MEASUREMENT: START -->

Measured on 28 December 2026 on a quiet machine, in the same way as the start figures: version 40cd592 before, version f8ffddf after (all work joined). Each cell says before / after.

**The website is as fast as before. No speed gain is claimed.** The differences are the normal variation of a measurement. Accessibility, best practices and SEO score 100 on all ten pages, before and after, and nothing moves while a page loads.

| Page            | Phone: score | Phone: main picture or text | Phone: blocked | Phone: scripts | Phone: everything | Computer: score | Computer: main picture or text |
| --------------- | ------------ | --------------------------- | -------------- | -------------- | ----------------- | --------------- | ------------------------------ |
| Homepage        | 99 / 99      | 2.11 s / 2.11 s             | 52 / 56 ms     | 196 / 196 KB   | 578 / 578 KB      | 100 / 100       | 0.57 s / 0.57 s                |
| Products        | 100 / 100    | 1.66 s / 1.66 s             | 52 / 52 ms     | 177 / 177 KB   | 523 / 524 KB      | 100 / 100       | 0.39 s / 0.39 s*               |
| One product     | 99 / 100     | 1.66 s / 1.66 s             | 74 / 53 ms     | 200 / 200 KB   | 495 / 495 KB      | 100 / 100       | 0.39 s / 0.39 s                |
| Services        | 100 / 100    | 1.66 s / 1.66 s             | 52 / 52 ms     | 177 / 177 KB   | 509 / 510 KB      | 100 / 100       | 0.39 s / 0.39 s                |
| One service     | 100 / 100    | 1.65 s / 1.66 s             | 54 / 52 ms     | 199 / 199 KB   | 453 / 452 KB      | 100 / 100       | 0.39 s / 0.39 s                |
| Projects        | 100 / 100    | 1.36 s / 1.36 s             | 51 / 57 ms     | 177 / 177 KB   | 495 / 495 KB      | 100 / 100       | 0.39 s / 0.39 s                |
| About           | 99 / 99      | 2.03 s / 2.03 s             | 54 / 57 ms     | 173 / 174 KB   | 470 / 470 KB      | 100 / 100       | 0.41 s / 0.41 s                |
| Contact         | 100 / 100    | 0.91 s / 0.91 s             | 50 / 53 ms     | 196 / 196 KB   | 388 / 388 KB      | 100 / 100       | 0.51 s / 0.51 s                |
| FAQs            | 100 / 100    | 1.51 s / 1.51 s             | 52 / 52 ms     | 175 / 175 KB   | 395 / 396 KB      | 100 / 100       | 0.35 s / 0.35 s                |
| Request a quote | 100 / 100    | 0.91 s / 0.91 s             | 57 / 60 ms     | 196 / 196 KB   | 383 / 384 KB      | 100 / 100       | 0.25 s / 0.25 s                |

\* The single run said 0.53 s. Repeated 7 times per version, in turns, both took 0.39 s every time.

Panel, database at 80 ms:

| Page             | Page complete | Database | Scripts of the page | Click from the menu |
| ---------------- | ------------- | -------- | ------------------- | ------------------- |
| Dashboard        | 111 / 111 ms  | 3 / 3    | 204 / 204 KB        | not measured        |
| Enquiries        | 121 / 121 ms  | 6 / 6    | 216 / 216 KB        | 134 / 118 ms        |
| One enquiry      | 101 / 104 ms  | 3 / 3    | 209 / 209 KB        | not measured        |
| Products         | 100 / 97 ms   | 4 / 4    | 212 / 212 KB        | 103 / 102 ms        |
| Edit a product   | 98 / 105 ms   | 5 / 5    | 250 / 250 KB        | not measured        |
| Add a product    | 101 / 101 ms  | 5 / 5    | 248 / 248 KB        | not measured        |
| Product Range    | 97 / 99 ms    | 4 / 4    | 212 / 212 KB        | not measured        |
| Categories       | 96 / 95 ms    | 4 / 4    | 231 / 231 KB        | 103 / 103 ms        |
| Services         | 95 / 95 ms    | 3 / 3    | 211 / 211 KB        | 103 / 103 ms        |
| Projects         | 96 / 95 ms    | 3 / 3    | 213 / 213 KB        | 102 / 103 ms        |
| Clients          | 95 / 97 ms    | 3 / 3    | 212 / 212 KB        | 102 / 102 ms        |
| FAQs             | 96 / 96 ms    | 3 / 3    | 212 / 212 KB        | 102 / 103 ms        |
| Website Settings | 97 / 100 ms   | 3 / 3    | 229 / 229 KB        | 103 / 103 ms        |
| SEO Settings     | 97 / 98 ms    | 6 / 6    | 237 / 237 KB        | 103 / 102 ms        |
| Admin Profile    | 95 / 94 ms    | 2 / 2    | 221 / 221 KB        | not measured        |

"Scripts of the page" are the files that the page itself names, so the figure does not depend on timing. The column "Scripts" in the start figures also counts what the menu had loaded ahead by then: the same version gave 177 KB once and 205 KB the next time.

What did become better is not in these tables, because it only shows when several things happen at once: see the next part.

<!-- FINAL MEASUREMENT: END -->

## What was changed

### 1. A save could stay invisible for up to 5 minutes

All visitors share one saved copy of the content. A save in the panel clears it, and the next visitor fills it again. When a visitor's read began just before a save and ended just after it, the old content was kept as if it were new.

Test: the owner hides or shows a product while a visitor's page is being read, 10 times per row.

| One of the database answers is late by | Old content on the website, before | After   |
| -------------------------------------- | ---------------------------------- | ------- |
| 0 ms                                   | 0 of 10                            | 0 of 10 |
| 100 ms                                 | 0 of 10                            | 0 of 10 |
| 250 ms                                 | 6 of 10                            | 0 of 10 |

So it was rare: it needed a visitor, a save and a slow answer at the same moment. Now a read that began before a change is done again.

### 2. A crowd asked the database the same question many times

50 visitors at the same moment, questions to the database:

| Situation                          | Before             | After   |
| ---------------------------------- | ------------------ | ------- |
| Just after a save                  | 423 to 450         | 9       |
| The copy is older than 5 minutes   | 72 to 387          | 9 to 18 |
| The database does not answer       | 450 for each crowd | 9       |
| The copy is ready (the usual case) | 0                  | 0       |

The waiting time did not change beyond the normal variation, because the stand-in database has no limit. A real one has a limited number of connections, so there fewer questions can only help. How much was not measured.

Files: `src/lib/supabase/cached-reader.ts` and `src/lib/supabase/server.ts`. Test: `tests/e2e/content-cache.spec.ts`. Three of its four parts fail on the old version. It also checks that a failed read shows the saved copy to everyone who waits, that it is tried again after 15 seconds, and that signing in does not cause extra reading without end.

### 3. A small fix on the way

Searching the enquiries while typing a number with +91 found nothing until the number was complete. It now finds the number from the fourth digit after +91 (`src/lib/admin/queries.ts`).

## What was checked and found good

**A save shows everywhere.** 13 addresses were read before and after hiding and showing a product and a service: all fixed pages with the quote form in them, two product and service pages, and the sitemap. Hidden items were gone at once, their own page answered "not found", and they came back on the same pages. A link under an answer to a hidden product was still there, and led to "not found". It is left out now (`src/components/shared/faq-list.tsx`).

**An outage.** With a copy, visitors keep seeing it. Without one, the first visitors wait until the database is given up after 5 seconds (6 to 9 seconds in all, with 50 at once), then everyone sees the saved copy that ships with the site, and the database is tried again after 15 seconds. All 50 visitors got a page each time. A failed read is never kept.

**Many visitors at once,** on one processor core:

| Visitors at the same moment | Pages per second | Middle wait | 95 of 100 within |
| --------------------------- | ---------------- | ----------- | ---------------- |
| 1                           | 91               | 9 ms        | 19 ms            |
| 10                          | 105              | 89 ms       | 141 ms           |
| 50                          | 103              | 0.45 s      | 0.60 s           |
| 200                         | 98               | 1.2 s       | 8.5 s            |

No errors. This is the start version. In turns with the new one, both were the same within 6%.

**A small rented server,** imitated with half a processor and 512 MB (start version):

| What                                                               | Result                                                   |
| ------------------------------------------------------------------ | -------------------------------------------------------- |
| Pages per second                                                   | 22 to 26                                                 |
| Memory with 30 visitors at once                                    | 128 MB                                                   |
| Most memory, while making pictures                                 | 299 MB                                                   |
| Very first page after a start                                      | 1.2 s, later pages 0.02 to 0.1 s                         |
| First visit after a new version, 36 homepage pictures made at once | 0.3 s for the first, 4.9 s for the other 35, later 0.2 s |

**Large lists in the panel,** with 200 products, 600 models, 300 projects and 2,000 enquiries, all made up: every page still answers in 94 to 106 ms and is complete in 143 to 217 ms. From a letter in the search box to the screen: 13 to 15 ms. The database questions per page do not grow with the rows, so there is no "one question per row" anywhere. Categories and SEO Settings draw the most (about 3,500 and 3,200 parts), which is fine at this size.

**The 6 questions of Enquiries and SEO Settings.** None is asked twice. Enquiries: is this an admin, the list, and one count for each of the four statuses; the count of "New" serves the menu too. SEO Settings: is this an admin, the count for the menu, pages, products, services, website.

**What one visit loads on a phone,** with every page scrolled to its end, in KB:

| Page        | Page | Styles and font | Scripts | Pictures | Loaded ahead (requests) | Everything |
| ----------- | ---- | --------------- | ------- | -------- | ----------------------- | ---------- |
| Homepage    | 50   | 65              | 213     | 738      | 268 (48)                | 1333       |
| Products    | 24   | 65              | 213     | 286      | 235 (36)                | 821        |
| One product | 34   | 65              | 213     | 182      | 202 (28)                | 696        |
| Services    | 23   | 65              | 209     | 269      | 220 (36)                | 786        |
| Projects    | 23   | 65              | 206     | 251      | 124 (16)                | 667        |
| Contact     | 21   | 65              | 206     | 37       | 124 (17)                | 452        |

"Loaded ahead" are the next pages, which is why clicks feel instant. They are asked for only when their link comes into view.

## Tried and left out

- **"Enquire now" without loading the quote page ahead.** It saves 59 KB and 16 requests on a homepage that is scrolled to its end. But loading ahead also brings the scripts of the form (23 KB). Without it, 4 of 22 presses on a product page took about 0.9 s instead of 0.43 s. The most important button is worth more than the saving. The change works only if the form's scripts are loaded in another way first.
- **Making all pictures before the first visit** (only considered, not tried). It would help the first visitor after a new version, but it costs a small server its processor at the worst moment.
- What was left out earlier stands in `docs/performance.md`.

## Database indexes: advice only

Nothing was applied. The times come from a throwaway PostgreSQL 16 with the schema of this project, access rules on and made-up rows, measured in the performance pass just before this report. They were not measured again.

| Query                         | 1,000 enquiries | 10,000  | 50,000  |
| ----------------------------- | --------------- | ------- | ------- |
| Newest 20 enquiries           | 0.19 ms         | 0.23 ms | 0.29 ms |
| Follow-ups, what is due first | 0.23 ms         | 1.5 ms  | 7.2 ms  |
| Count of one status           | 0.27 ms         | 2.2 ms  | 11.8 ms |
| Search                        | 0.68 ms         | 3.4 ms  | 17.1 ms |
| Dashboard                     | 2.4 ms          | 10.7 ms | 39.0 ms |

1. Add nothing now. The way to the database takes far longer than any of these.
2. Keep `products_category_idx` and `products_service_idx`, also when Supabase calls them unused. They serve changing and deleting a category or service, and small tables do not count them. Every link between tables has its index.
3. Look again at about 50,000 enquiries. Then these two would help:
   - Search: the extension `pg_trgm` and a GIN index on `enquiries.search_text` with `gin_trgm_ops`.
   - Follow-ups: an index on `follow_up_at` where `status = 'follow_up'`.

## Advice for the hosting

- Use `/robots.txt` as the address of the health check, as in `DEPLOYMENT_CHECKLIST.md`. It needs no database. The homepage can wait more than 5 seconds during an outage, and a host may then restart a website that is fine. After a new version, open the homepage once yourself, so that you and not a visitor get the slow first page.
- 512 MB of memory is enough. One server process is assumed: with several, a save would clear the copy of one process only, and the others could show old content for up to 5 minutes.
- Next.js closes a quiet connection after 5 seconds. Some hosts keep connections open longer and then show an occasional error 502. If that happens, start with `next start --keepAliveTimeout` and a longer time than the host uses.
- Choose a region near the database.

## Can only be measured once the site is online

- The real time to the first byte, with the distance between visitor, host and database.
- What real visitors see (Core Web Vitals in Google Search Console, after about 28 days with enough visitors).
- Compression and picture delivery through the host's own network.
- The limits of the real database with many visitors at once.
- Real phones. Here phones were imitated in a browser.
