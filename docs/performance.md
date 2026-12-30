# Performance

Measured on 25 December 2026 on the owner's computer (2-core Intel i3-1115G4, 8 GB memory). "Before" is the first commit, "after" is this version, run in turns on the same day. Times on this computer vary by 20% and more, so only repeated differences are listed as faster.

## Which command

| Command        | For                                  | How fast                                                            |
| -------------- | ------------------------------------ | ------------------------------------------------------------------- |
| `npm run fast` | Looking at the site, using the panel | Pages open in about 0.05 to 0.1 seconds                             |
| `npm run dev`  | Changing the code only               | Prepares a page when it is first opened. Never judge the speed here |

## Results

| What                                                                 | Before             | After                                   |
| -------------------------------------------------------------------- | ------------------ | --------------------------------------- |
| Development server with a saved cache, 11 pages opened once (3 runs) | 12.2, 38.3, 30.9 s | 4.9, 20.4, 14.3 s                       |
| Saved cache of the development server                                | 701 MB             | 244 MB                                  |
| Development server from an empty cache, 11 pages (2 runs)            | 27.8, 21.0 s       | 21.7, 20.4 s (same)                     |
| Page opened again in development                                     | 0.1 to 0.6 s       | 0.1 to 0.6 s (same)                     |
| Full build without a cache                                           | 30 s               | 31 s (same, with 11 more admin screens) |
| Packages the site is built on                                        | 16                 | 13                                      |

Script files on a first visit, compressed. "Before" here is this version just before its libraries were taken out.

| Page           | Before | After  |
| -------------- | ------ | ------ |
| Homepage       | 234 KB | 203 KB |
| Products       | 234 KB | 168 KB |
| Login          | 213 KB | 182 KB |
| Categories     | 255 KB | 194 KB |
| Edit a product | 264 KB | 201 KB |
| Settings       | 244 KB | 192 KB |

Against the first commit, measured without a database: homepage 230 to 203 KB and login 213 to 182 KB, but products 177 to 203 KB and contact 225 to 235 KB. Those two are heavier because they load the next pages ahead, which is what makes the clicks fast.

Clicks on the built site, with a stand-in database that answers as slowly as Mumbai: public pages 40 to 86 ms, all eleven admin pages 33 to 103 ms (mouse and phone), sign in 0.9 s, showing or hiding a product 0.35 s until it is stored. Measured again on 27 December 2026 after the panel was reworked, with an instant stand-in database: ten admin pages 55 to 102 ms, 161 to 204 kB of JavaScript.

## What made the difference

- One icon library held thousands of marks in one file and was read for three icons. They are now three small drawings.
- `radix-ui` and `resend` (75 packages with everything they brought) gave way to native HTML and one `fetch`.
- The rules of a form load when the form is used, not with the page.
- Pages are loaded ahead: the public menu, the three daily admin pages, any admin link the pointer reaches, and all pages when the phone menu opens. Without this a page shows its loading screen for at least 300 ms, because React keeps a loading screen that long.
- Public pages read one saved answer from the database, renewed after every save in the panel. The Dashboard needs one database call. Enquiries come 20 at a time.

## Tried and left out

- Turning off source maps or the disk cache, and leaving the Supabase packages out of the compile: no difference beyond the normal variation, so the settings stay as Next.js ships them.

## How to repeat it

- Build: delete `.next/cache/turbopack`, then time `npm run build`.
- Clicks: `npm run fast`, open the page, and read the times in the browser's Performance panel.
- Development: start `npm run dev`, open each page once, and read the times it prints. Do it at least twice.

## Added on 26 December 2026

- Public pages answer `private, no-cache` instead of `no-store`, so the browser may keep them for the Back button. Admin pages stay `no-store`.
- The amount loaded on a first visit did not change.

## Added on 28 December 2026

Three versions of the built site were measured in turns on the same Linux machine: before the work of this day, with the new design, and with the new design made faster. Lighthouse 3 times per page, middle value, a phone on slow 4G. The site was already fast: the pages score 99 or 100 for speed and 100 for the other three, and nothing moves while loading.

| What (phone, unless it says otherwise)                       | Before         | New design | Now        |
| ------------------------------------------------------------ | -------------- | ---------- | ---------- |
| Products and Services, main picture there                    | 2.56 s         | 1.66 s     | 1.66 s     |
| Homepage, main picture there                                 | 2.11 s         | 2.11 s     | 2.11 s     |
| About, main picture there (new photo)                        | 1.43 s         | 2.03 s     | 2.03 s     |
| Contact and Request a quote, script files                    | 233 KB         | 233 KB     | 196 KB     |
| Other public pages, script files                             | 178 to 204     | 178 to 206 | 173 to 202 |
| Homepage on a computer, everything                           | 946 KB         | 954 KB     | 746 KB     |
| About, everything                                            | 475 KB         | 503 KB     | 470 KB     |
| Enquiries in the panel, script files of the page             | 207 KB         | 208 KB     | 177 KB     |
| Saving a product, database at 80 ms                          | 0.38 to 0.41 s | 0.38 s     | 0.31 s     |
| Another page of the panel after a minute, database questions | 2              | 18 to 22   | 4          |
| Any page of the panel opened or clicked, database at 80 ms   | 0.1 s          | 0.1 s      | 0.1 s      |

From a press to the answer on the screen, on a phone with a processor four times slower: 56 to 88 ms for the menu, an industry, a question, the quote window, a larger photo and an empty form.

Before this day the menu did not read its number again at all while pages changed, which is why it asked only 2 questions.

What made the difference:

- The first picture of Products, Services and Projects is asked for with the page and not after it.
- The buttons took one or two words from the page texts, and with them every page loaded the texts of the whole website. Those words have a small file of their own (`src/content/labels.ts`).
- The rules of the contact and quote form come with the first field that is reached. The Enquiries page no longer loads them at all.
- Five of the six tall photos of "Industries we serve" wait until the list is reached. Logos and page headers load in the size they are shown.
- The menu of the panel reads its number of new enquiries on its own, and saving an item no longer reads the whole item first.

Tried and left out:

- The styles inside the page instead of in a file: the first words came 0.2 s later.
- Styles without those of the panel: a quarter smaller, but the first words came no sooner, and there would be two style files to look after.
- A font without accented letters: 12 KB less, nothing sooner.
- A larger main photo on product and service pages for laptops: hardly sharper, and there 0.06 to 0.08 s later.
- Fewer picture widths, form rules without their helper, and sharing one database answer between visitors who arrive at the same moment: too little gain, or a risk of showing old content after a save.
- More database indexes: not needed below about 50,000 enquiries.

For later changes: everybody who waits for the content shares one read, and a read that began before a change in the panel is done again. This works because every change goes through `createSessionClient()`. A change made any other way must call `noteChange()` as well. Every save still calls `updateTag`.

## Added on 31 December 2026

- Weight of a first visit (compressed, saved content, same computer for both). Scripts did not grow: homepage 163.5 KB before and after, Products 158.4, Contact 179.3. Styles 23.4 KB. The HTML of a product page went from 31.5 to 34.2 KB, because its questions are now in view.
- Picture sizes of 2048 and 3840px are gone from `next.config.ts`: no photo is wider than 1600px, so they only made pages longer and filled the picture cache.
- Every page is drawn on the server in 13 to 40 ms with the content at hand.
- Lighthouse was not run that night, because no browser was available. The last results are the ones above.
