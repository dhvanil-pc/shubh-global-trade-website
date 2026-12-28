# Project audit

State: 28 December 2026, branch `281226_Changes`. The first part sums up the whole check before the handover. After that comes the detail for structure and code.

## The whole check in one table

| Area                 | Main faults found and corrected                                                                                                                                                                           | Read more                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Structure and code   | The starting content could not be loaded into a new database. Changing a web address closed the form. A note could be stored twice                                                                        | Below                                                                                                                                        |
| Security             | No way in was found. The private address of the panel stood in a public file. A form accepted 6 MB from anyone                                                                                            | [SECURITY_REVIEW.md](SECURITY_REVIEW.md)                                                                                                     |
| Speed                | Already fast. Old content could stay visible for up to 5 minutes after a save, in rare cases. 50 visitors at once asked the database up to 450 questions, now 9                                           | [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md)                                                                                               |
| Forms and layout     | The page was lost when the quote form could not be loaded. An answer could link to a hidden product. Photo windows were cut off on very low screens. The phone menu stayed open when the keyboard left it | Tests: `tests/e2e/responsive.spec.ts`                                                                                                        |
| Search engines       | "Get directions" led to the middle of the map picture instead of the shop. Some business data for Google had no address                                                                                   | [SEO_AUDIT.md](SEO_AUDIT.md)                                                                                                                 |
| Tests                | Large parts of the panel, empty lists, outages and links had no test. Now they do                                                                                                                         | [TEST_REPORT.md](TEST_REPORT.md)                                                                                                             |
| Hosting and handover | Nothing was written down about hosting, backup and accounts. Wrong settings left no line in the server log                                                                                                | [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md), [CLIENT_HANDOVER.md](CLIENT_HANDOVER.md), [BACKUP_AND_RESTORE.md](BACKUP_AND_RESTORE.md) |

The live database was only read. Its content, its tables and its rules were not changed. The design was not changed, and no form field was added or taken away.

**Judgement on 28 December 2026:** ready for production 8 out of 10, ready for the handover 7 out of 10. The website itself is ready. What is missing are the points below, and most of them only the owner can do.

## Open before the website goes online

1. **No backup.** The free plan of Supabase keeps none. Make one every month, or take the paid plan, and try once to put one back ([BACKUP_AND_RESTORE.md](BACKUP_AND_RESTORE.md)).
2. **No host yet.** The website has never run on a real host with the real domain, the real email service and the real login service. Follow [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md).
3. **The code on GitHub is public.** Make it private.
4. **The new business email is not tested yet.** The old address could not receive mail. The website shows info@shubhglobaltrade.com since 28 December 2026: send a message to it and see that it arrives.
5. **Three claims need a proof from the owner:** the ISO certificate, "500+ clients" and the founding year ([questions-for-owner.md](questions-for-owner.md)).
6. **Nothing runs the tests by itself.** Run them before every new version ([TEST_REPORT.md](TEST_REPORT.md)).

## How the structure and the code were checked

All of `src` was read (307 TypeScript files, about 24,000 lines), except the longer website texts in `src/content`, some drawings and the parked size finder. The SQL files, the scripts and the unit tests were read too. The faults were repeated on a build of the old state where the table says so, with the stand-in database of the tests or with an empty Postgres 16 on this computer. Nothing was run on the live database.

## Architecture in short

| Part              | How it works                                                                      | Judgement                                      |
| ----------------- | --------------------------------------------------------------------------------- | ---------------------------------------------- |
| Pages (`src/app`) | Load data, set the search texts, put sections together                            | Thin, as the rules ask                         |
| Content           | Supabase first. A saved copy in `src/content` when the database cannot be reached | Works, and an outage never shows an empty page |
| Reading           | `createCachedReader`, one cache tag for everything visitors see                   | Clear. Every save empties the cache at once    |
| Admin panel       | One set of parts for lists, forms, photos and previews                            | A new kind of item needs little code           |
| Saving            | Server actions that check the login first, then the values, then save             | The same order everywhere                      |
| Rules of forms    | One Zod schema for the browser and the server                                     | No rule is written twice                       |
| Browser code      | 95 of 307 files have `"use client"`, mostly small parts and the panel             | Reasonable                                     |

No change to the architecture is needed.

## Faults found and corrected

| Problem                                                                                                                                                                     | Cause                                                                                                                                                | Correction                                                                                   | Proof                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The starting content could not be loaded into a new database.** `3_seed.sql` stopped at the first product, so products, projects, questions and search texts stayed empty | The script guessed the kind of a list from its content. An empty list of the kind JSON was written as an empty text list, which the database refuses | The column now decides the kind (`scripts/seed-sql.ts`)                                      | Before: the error. After: the file loads, also twice, on Postgres 16. A unit test compares the columns with `1_schema.sql` and checks that the file is up to date |
| **After changing the web address of a product or service the form was replaced by "This item no longer exists"**, although it was saved                                     | The panel opened both by their web address. After saving, the page was drawn again at the old one                                                    | The panel opens them by their ID, like every other item. The short address still leads there | Found by the browser tests. After: the form stays and says "Saved", for a product and a service                                                                   |
| **A note could be stored twice** by a double press, while another note was open for editing                                                                                 | The button showed "busy" only when no note was being edited                                                                                          | Adding and changing each have their own busy state                                           | Before: three notes stored after two were written. After: two                                                                                                     |
| **"Undo" disappeared at once** when the last enquiry of page 2 changed its status                                                                                           | The page sent the browser to page 1 in a way that took the whole list, and its message, off the screen                                               | The list goes to page 1 itself and stays                                                     | Before and after in a browser. Undo stays and works                                                                                                               |
| "Show all enquiries" said for a moment that there are no enquiries at all                                                                                                   | The numbers of the old search were compared with the new choice                                                                                      | Numbers and choice now come from the same answer                                             | Before and after, with a slow answer                                                                                                                              |
| The Forward button did not open an enquiry again                                                                                                                            | The list remembered for ever which one was closed                                                                                                    | It forgets it when the address has changed                                                   | Before and after in a browser                                                                                                                                     |
| No new enquiries appeared on a computer whose clock is behind                                                                                                               | The time of the server was compared with the clock of the computer                                                                                   | Only the distance between the two counts                                                     | Before and after, with a clock ten minutes behind                                                                                                                 |
| After Undo with the keyboard the message never closed by itself                                                                                                             | The button that had the focus was gone before it could say so                                                                                        | Pressing Undo ends the pause                                                                 | Before: still there after 12 seconds. After: gone                                                                                                                 |
| An enquiry without a digit in its phone field showed "Call +91" in the list                                                                                                 | One of four places missed the rule. The form refuses such a number, the database does not                                                            | One rule in `enquiry-links.ts`                                                               | Unit test, and a browser run after the change                                                                                                                     |
| SEO Settings could say "Saved" although the old picture stayed                                                                                                              | The error of a read before saving was ignored                                                                                                        | The save stops and says so                                                                   | After: a read that fails gives the right message. The old behaviour is known from the code only                                                                   |
| On a slow computer the cursor did not go to the box with a mistake when its section was closed                                                                              | A section that is still opening refuses the cursor. The form tried twice within two frames and gave up                                               | It tries for up to 3 seconds and stops when the person goes to another box                   |
| On phones one arrow of "Change order" was cut off (320 to 375px), "Visitors can see it" lost its end, and a time ran under its icon                                         | Fixed widths added up to more than the screen                                                                                                        | Smaller handle and gaps on phones                                                            | After: measured at 320, 360, 375 and 390px, nothing cut, no sideways scroll                                                                                       |
| Pictures could be sent in full size (135,784 instead of 6,212 bytes in the test) on a host that removes development packages after the build                                | The picture library `sharp` was listed as a development package                                                                                      | It is a normal package now. The tested Node versions (22 to 26) are named in `package.json`  | Measured in a clean copy with the part "deployment"                                                                                                               |
| A hint named a part of the website that has another name now                                                                                                                | Old wording                                                                                                                                          | "Product Range"                                                                              | By reading                                                                                                                                                        |

Two faults on the public website were found here and corrected with the part "forms and layout": the quote window took the whole page away when its script could not be loaded, and an answer could link to a product that was hidden or renamed.

## Tidied

- Rules around an enquiry that stood in three or four places are written once: the kind of an enquiry, when a follow-up counts and is overdue, and the complete phone number.
- The message about pictures from other websites is written once.
- The dropdowns above lists know their own values, so three type casts are gone.

## Types

- TypeScript runs in strict mode without errors. A search found no non-null assertion (`!`) in `src`.
- `any` is used once, in `src/lib/admin/queries.ts`, for answers of the database. The rows go to typed functions right after that.
- Rows for visitors are converted one by one. A row that cannot be read is left out and logged, and never breaks a page.
- Rows of enquiries are trusted as they are. The database itself checks them (kind, status, lengths, not empty).

## Unused code and packages

| Check                                                                                           | Result                                                                                       |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Unused variables, parameters and imports (`tsc` with `noUnusedLocals` and `noUnusedParameters`) | None                                                                                         |
| Files that nothing imports                                                                      | Two, removed: `product-links.tsx` and `ruled-list.tsx` in `src/components/catalog`           |
| The size finder (`capacity-section.tsx` and its files)                                          | Not in use on purpose. The owner wants it to come back                                       |
| Exports that only their own file uses                                                           | Two parts of the panel, closed. The others are types and do no harm                          |
| Packages                                                                                        | All 26 are used. Our code does not import `sharp`; Next.js needs it to make pictures smaller |

## Next.js 16

The functions in use were compared with the guide in `node_modules/next/dist/docs`.

- `updateTag` is called in server actions only, as it must be. `retry` in `error.tsx` is the present name.
- `unstable_cache` still works, but the guide advises `use cache` for most uses. A change means switching on Cache Components for the whole website. Advice: leave it, and look at it again with the next large version of Next.js.
- `unstable_rethrow` stands in both places where a `try` could swallow a redirect.

## Checked and good

One suspicion was not a fault. "Show on the homepage too" seemed to undo an early click. In fact the box is locked, and still looks unticked, until the code of the page has loaded, and the test had read it too early. Measured again with real clicks: 0 of 60 were undone.

These parts were read and nothing had to be changed: times and dates (always Indian time), undo in the lists, forms that keep words typed while saving, photos that are cleaned up only when nothing uses them, folding and searching lists, error pages with "Try again", loading shapes, the email of an enquiry, the AI texts and their check for invented facts, and the SQL functions.

## What remains

| Point                                                                                                       | Effect                                                            | Advice                                                            |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| A changed web address has no automatic redirect                                                             | Old links to that page stop working. The form says so             | Change an address only when it is needed                          |
| Two groups of projects whose names differ only in capital letters are two groups (from the code, not tried) | Two headings, and the jump button of both leads to the first      | Choose the group from the list in the form                        |
| A product and a service with the same web address (possible, because each kind has its own list)            | "Enquire now" on the product then chooses the service in the form | Give each its own address, as now                                 |
| No types made from the database                                                                             | A renamed column shows only when the code runs                    | When the database changes next, let Supabase write the types file |

## For the next developer

- **A new public page** needs, besides the list in `.claude/rules/architecture.md`, its first word in the `matcher` of `src/proxy.ts`. Without it the page still works, but passes through the check of the panel for nothing. The matcher names the public pages and not the panel, because Next.js copies it into a file that everybody can read.
- **A new page of the panel** is found by `tests/e2e/security.spec.ts`: the test compares its list with the pages of the finished website and names the one that is missing.
- **Every change to the content** goes through `createSessionClient()`, which also notes the change for the shared copy. A change made another way must call `noteChange()` (`src/lib/supabase/cached-reader.ts`).
- **One server only.** The limits on passwords and messages, and the shared copy of the content, are kept on the server itself.
