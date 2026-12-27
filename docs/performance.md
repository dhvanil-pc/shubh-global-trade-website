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
- Lighthouse before and after: `docs/seo-report-2026-12-26.md`. The amount loaded on a first visit did not change.
