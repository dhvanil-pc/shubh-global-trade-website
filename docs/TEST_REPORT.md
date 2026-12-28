# Test report

28 December 2026. For the owner and the next developer. How to run the tests, what they cover, what they found, and what only a person can check after the website is online.

**No test ever reaches the real database, the real email service or the Google AI.** Small stand-ins on the same computer take their place, with made-up people and products. The tests can be run at any time without changing anything on the website.

## Result of the last complete run

<!-- FINAL NUMBERS: update after a complete run -->

| What                        | Result                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| Date and version            | 28 December 2026, `91b9728`, after all work was joined. Later commits change documents only |
| Lint and TypeScript         | No error, no warning                                                                        |
| Production build            | Finished, built from nothing                                                                |
| Unit tests (`npm run test`) | 28 of 28 passed                                                                             |
| Browser tests               | 178 passed, 0 failed, no test repeated. Run in 4 parts at once: 2 minutes 38 seconds        |
| Left out on purpose         | 2, for the size finder, see below                                                           |

The same day, a program walked through 23 steps from the visitor's enquiry to the owner's note and a changed product, without an error in the browser. And with the real content, reading only: 18 pages, 20 links and 45 pictures opened without a problem.

<!-- END OF FINAL NUMBERS -->

An earlier run on the same day, from a fresh copy of the project with the commands below: build finished, 28 of 28 unit tests and 176 of 176 browser tests passed, 2 left out on purpose, no test repeated. The browser tests took about 8 minutes.

## How to run the tests

From a fresh copy of the project, with Node.js 22 or newer:

```bash
npm ci
npx playwright install chromium   # the browser, once per computer
npm run build                     # the tests use the finished website, not "npm run dev"
npm run test                      # the rules in the code, a few seconds
npm run test:e2e                  # the website and the panel in a real browser
```

- No `.env` file is needed. The tests bring their own settings and ignore yours.
- The ports 3100, 3101 and 3999 must be free. Three small servers start and stop by themselves.
- After a change in the code run `npm run build` again. The tests would look at the old website otherwise.
- One file: `npx playwright test links.spec`. One test: `npx playwright test -g "sixth message"`.
- To see the browser at work: add `--headed`. To go through a test step by step: add `--ui`.
- The complete run took about 8 minutes on a computer with 4 processors, because the tests share one stand-in database and run one after another. On several computers at once: `--shard=1/4` to `--shard=4/4`. Every part starts its own servers.
- These commands were tried on a fresh copy, except the download of the browser: the test computer had it already and does not allow that download.

## What is covered

There are 208 tests in 17 files: 28 for the rules in the code (`tests/unit`) and 180 in a browser (`tests/e2e`). Files marked **new** were added in this review.

### Public website

| Part                             | What is checked                                                                                                                       | Where                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Homepage                         | Order of the sections, trust points, labels on the photo, industries, questions, clients, products and services with their links      | `pages`, `mobile`                                      |
| Product list and details         | Main photo everywhere, jump buttons, every box the panel has (overview, features, figures, places, photos, price), folding on a phone | `pages`, `content-pages` **new**, `everywhere` **new** |
| Product models                   | 0, 1, 2, 3 and 5 models, the window with photos and figures, asking for one model                                                     | `forms-and-data`, `content-pages` **new**, `admin`     |
| Service list and details         | Jobs, places, products that belong to it, buttons                                                                                     | `pages`, `content-pages` **new**                       |
| Projects                         | Groups, large view with mouse and keyboard, from the homepage too, link to the product                                                | `pages`, `content-pages` **new**                       |
| About, Contact, FAQs, Privacy    | Heading, texts for Google, layout, map only when asked for, all questions                                                             | `pages`, `links` **new**                               |
| Request a quote, page and window | Product already chosen, sending, back to the same page, and the page opens when the window cannot load                                | `forms-and-data`, `pages`, `form-checks` **new**       |
| Menu, phone menu, footer         | Every entry opens its page. Every link on every page is followed and has to answer, also links to a part of a page                    | `pages`, `mobile`, `links` **new**                     |
| Phone, WhatsApp and email links  | On every page the number from Website Settings and no other, with the right first message                                             | `links` **new**                                        |
| Rules of the forms               | Every box of both forms with wrong and right values, the words of every message, keyboard only, and checked again on the server       | `form-checks` **new**, `forms-and-data`                |
| When sending goes wrong          | Database away, email away, both away, no internet, too many messages from one person, too many in an hour, pressed twice, a bot       | `form-checks` **new**, `forms-and-data`                |
| Nothing to show                  | No products, services, projects, clients or questions: every page still opens without an empty frame                                  | `empty-and-away` **new**                               |
| Something hidden                 | Its page answers 404, and it is gone from lists, menus, the form, the search file and links under questions                           | `empty-and-away` **new**, `seo`                        |
| Database away                    | Visitors see the saved copy, and the database again afterwards                                                                        | `empty-and-away` **new**, `content-cache`              |
| Screen sizes                     | 320 to 1920 pixels, text size, size of buttons, nothing cut off                                                                       | `responsive`, `mobile`, `pages`                        |
| Accessibility                    | Automatic check (axe) of every page, keyboard, without JavaScript, with reduced motion                                                | `pages`, `admin`                                       |
| Search engines                   | Titles, descriptions, one main heading, structured data, sitemap, robots, old addresses, share picture                                | `seo`, `pages`                                         |

### Admin panel

| Part                          | What is checked                                                                                                                              | Where                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Login and logout              | Right and wrong password, waiting after too many tries, ended login, signing out here and on other devices, no page or action for a stranger | `security`, `admin`, `round-trip`              |
| Dashboard                     | Figures, pending enquiries, marking as contacted with Undo, the number in the menu                                                           | `admin`                                        |
| Enquiries                     | Pages, tabs with numbers, search, dates, order, status with Undo, the panel at the right, back and forward button, calling                   | `admin`, `enquiry-work` **new**                |
| Notes and follow-up           | Adding a note once, words that are not saved, setting a follow-up, history                                                                   | `admin`, `enquiry-work` **new**, `round-trip`  |
| File for Excel                | Holds what the list shows, never the notes, opens safely                                                                                     | `admin`, `logic`                               |
| Products, models, services    | Add, change, hide, order, delete. Changing one box leaves all others as they were. Every mistake is explained. A new web address             | `round-trip`, `admin`, `admin-content` **new** |
| Projects, clients, FAQs       | The same, and projects as pictures or rows with a large view                                                                                 | `round-trip`, `admin`, `admin-content` **new** |
| Categories                    | New name, a name that is taken, order, products in and out                                                                                   | `admin`, `admin-content` **new**, `round-trip` |
| Website Settings              | Every box is saved, one change leaves the others alone, menus hidden and shown                                                               | `admin`, `admin-content` **new**               |
| SEO Settings                  | Words of pages, products and services, codes of Google and Bing, missing and double words                                                    | `admin`, `round-trip`, `logic`                 |
| Photos                        | Wrong kind, larger than 5 MB, broken, one too many, dropped in, order, replace, remove, nothing left behind                                  | `admin`, `admin-content` **new**, `security`   |
| Showing and hiding            | At once from the list, with Undo                                                                                                             | `admin`, `round-trip`                          |
| Order                         | By dragging and with the arrows, Cancel changes nothing                                                                                      | `admin`, `round-trip`                          |
| Search, filters, more than 20 | 45 items on pages, search and filter look through all of them, kept after editing                                                            | `admin`, `admin-content` **new**               |
| Unsaved changes               | Asked about before leaving, words typed while saving stay                                                                                    | `admin`, `round-trip`                          |
| Write with AI                 | Suggestions first, invented figures left out, nothing saved by itself, no personal data sent                                                 | `admin`, `logic`                               |

### From the panel to the website

| Change in the panel                                       | Checked on                                                                                         | Where                |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------- |
| Every box of a new product, model, service                | Its own page                                                                                       | `everywhere` **new** |
| New name and address of a product                         | Every page, the form, the related products, the projects and the search file; the old name nowhere | `everywhere` **new** |
| Another main photo                                        | Homepage, list, own page, related products                                                         | `everywhere` **new** |
| Project taken off the homepage                            | Gone there, still on Projects                                                                      | `everywhere` **new** |
| Phone, WhatsApp, email, address, hours, map, social pages | Top strip, footer, Contact, questions, Call and WhatsApp bar on every page                         | `everywhere` **new** |
| Business name                                             | Every page                                                                                         | `everywhere` **new** |
| Add, change, hide, delete of each kind                    | The lists and pages where visitors see it                                                          | `round-trip`         |

## What the tests found in this review

| Fault                                                                                                                                                                                                | State                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Changing the web address of a product or service saved it, but then the panel said "This item no longer exists"                                                                                      | Corrected, tested in `admin-content`               |
| The heading "Why choose Shubh Global Trade" stayed when the business name was changed in Website Settings                                                                                            | Corrected, tested in `everywhere`                  |
| A question kept its link to a product that was hidden, so visitors reached "Page not found"                                                                                                          | Corrected, tested in `empty-and-away`              |
| "Enquire now" failed when the form for the window could not be loaded on a weak line                                                                                                                 | Corrected, tested in `form-checks`                 |
| A note about an enquiry could be saved twice, Undo went away with the last enquiry of a page, the forward button did not open an enquiry again                                                       | Corrected, tested in `enquiry-work`                |
| On a slow line the panel said for a moment that there are no enquiries                                                                                                                               | Corrected, tested in `enquiry-work`                |
| "Get directions" led to the middle of the map picture, beside the shop                                                                                                                               | Corrected, tested in `links`                       |
| On a slow computer the cursor did not go to the box with a mistake when its section was closed (14 of 18 times on a computer made 6 to 20 times slower, now 0 of 18). Found by the last complete run | Corrected, tested in `admin`                       |
| The tests themselves: an interrupted run left its made-up content for the next run, and some tests shared the limit of 5 messages per visitor                                                        | Corrected: every run and every visitor start fresh |

Eleven of the new tests belong to these corrections. Each of them failed on the website before the correction and passes after it.

**No fault after all**

- A program that ticked a box in a form of the panel at the very first moment seemed to lose the tick (3 of 25 times). Counting the clicks showed why: while the code of the page still loads, the form is locked and its boxes look empty, so the program thought the box was already right and never pressed it. On a computer made 8 times slower this happened 17 of 18 times, each time with 0 clicks. Every real click was saved: 41 of 41 here, and 60 of 60 in a second check.

**Left as it is**

- The Projects page without any project shows its heading and the band at the end, without a sentence in between. With projects, as now, nobody sees this.

## Would the tests notice a fault?

A test that can never fail is worth nothing. So 15 faults were put into a copy of the website on purpose, the copy was built again, and the new tests were run on it.

| Fault put in                                                  | Noticed by                    |
| ------------------------------------------------------------- | ----------------------------- |
| WhatsApp links with one digit missing                         | `links`, `everywhere`         |
| A wrong address in the footer                                 | `links`, twice                |
| A link to another website without its protection              | `links`                       |
| The limit of 5 messages switched off                          | `form-checks`                 |
| The limit in the database not recognised                      | `form-checks`                 |
| One rule of the contact form taken out                        | `form-checks`                 |
| The Send button can be pressed again while sending            | `form-checks`                 |
| "Where it is used" of a service not saved                     | `admin-content`, `everywhere` |
| Photos up to 50 MB allowed                                    | `admin-content`               |
| Long lists without pages                                      | `admin-content`               |
| A category name that is taken not recognised                  | `admin-content`               |
| Every project on the homepage, also those that are not chosen | `everywhere`                  |
| Figures missing in the window of a model                      | `content-pages`, `everywhere` |
| Wrong products on the page of a service                       | `content-pages`, `everywhere` |
| Large photos that stop at the last one                        | `content-pages`               |

One more was tried and makes no difference: when the website forgets to leave out hidden products, the database refuses to give them to visitors anyway, and the stand-in does the same.

**Order.** The tests do not lean on each other: 59 of them (the seven new files and the older form tests) were run one by one in a random order against one running website. All 59 passed.

## What the tests cannot check, and how to do it by hand

The tests use one browser (Chromium) and stand-ins. They say nothing about the real services, a real phone, other browsers or the hosting. **Please do these checks once when the website is online**, with your own phone, and again after a bigger change. It takes about half an hour.

| Check                 | How                                                                                                                                                   | Right when                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| A real enquiry        | Open the website on your phone with mobile data, press "Request a quote", fill it in with your own name and number, send it. Do the same on "Contact" | Both say "Your message was sent", and both stand in the panel under Enquiries with every word you typed |
| The real email        | Look into the inbox that is set for enquiries, also under Spam                                                                                        | Both emails are there within a few minutes. "Reply" goes to the email address you typed in the form     |
| A real call           | Press "Call" at the bottom of the screen, and every number in the footer                                                                              | The right phone rings                                                                                   |
| WhatsApp              | Press the WhatsApp button on the homepage and on one product                                                                                          | The chat of the business opens with a first message, and on the product page it names the product       |
| The way to the shop   | Press "Get directions"                                                                                                                                | Google Maps shows your shop with its name                                                               |
| Sharing               | Send the address of one product to yourself in WhatsApp                                                                                               | The message shows the photo and the name of the product                                                 |
| iPhone and Android    | Open the homepage, one product, the menu and the quote form on both                                                                                   | Nothing is cut off, everything can be pressed                                                           |
| The panel on a phone  | Sign in, change one word in a question, save, look at the website, change it back                                                                     | The change is on the website at once, and gone again after changing it back                             |
| A photo of your phone | Add a photo from your phone to a product that is hidden, save, then remove it again                                                                   | The photo shows in the preview                                                                          |
| The file for Excel    | Enquiries, "Export CSV", open the file in your own Excel                                                                                              | Names, numbers and Indian letters are readable                                                          |
| Write with AI         | Open a question, "Write with AI", ask for a text, press "Discard"                                                                                     | A text comes, and nothing is changed                                                                    |
| Clean up              | Delete the test enquiries at the bottom of their pages                                                                                                | The number beside Enquiries is right again                                                              |

If one of these is not right, the checklist for going online (`docs/DEPLOYMENT_CHECKLIST.md`) names the setting that belongs to it.

## For the next developer

- `tests/support/stub-services.mjs` is the stand-in for Supabase, Resend and Gemini. A test tells it what to answer through `http://127.0.0.1:3999/control`: other rows, an outage, email that fails, late answers.
- `tests/support/website.ts` has what most tests need: rows of your own (`productRow(1, { ... })`), signing in, a visitor with an address of its own, and time to type without waiting.
- Every test puts the stand-in back when it ends, also when it fails. A new test has to do the same (`emptyHands`), or the next one starts with its rows.
- The website keeps content for five minutes. After changing rows call `fillWebsite` or `readAgain`, otherwise the visitor still sees the old ones.
- Test what a person sees and does. No fixed waits and no repeats to hide a test that fails now and then: look for the reason.
- A new page, kind of item or form gets its place in the tables above.
- Two tests are left out on purpose: they belong to the size finder, which the owner took off the website for now. They come back with it.

**The slowest tests** in the run from a fresh copy. None of them is worth splitting: the two that wait do so because the website itself waits 15 seconds after an outage before it asks the database again.

| Test                                                                 | Seconds |
| -------------------------------------------------------------------- | ------- |
| `pages`: every page, with its layout and the check for accessibility | 21      |
| `admin`: every admin screen on phones and tablets                    | 18      |
| `empty-and-away`: the database is away and comes back                | 17      |
| `content-cache`: a failed read is tried again                        | 17      |
| `responsive`: every admin page at nine widths                        | 15      |
