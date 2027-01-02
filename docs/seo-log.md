# SEO log

The record of every meaningful change that went live: date, URL or file, what changed and why. Newest first.

## 2 January 2027 (evening)

- `/products`: new list "Not sure which one you need?" at the foot of the page. Five things people see (white marks on taps, a salty taste, weak flow, many people to serve, a factory process), each linked to the product that usually helps, and it says a water test decides. Why: people often search for the problem before they know the name of the system, and it gives the product pages links from the list page. Files: `src/components/catalog/sign-links.tsx`, `src/content/pages.ts`, `src/app/(site)/products/page.tsx`.

## 2 January 2027

- **Product and service pages** (`/products/*`, `/services/*`; `src/components/shared/item-guides.tsx`, `src/lib/blog/listing.ts`): beside the questions, "Read more in our guides" links the live blog posts that name the product or service (a service also counts the posts about its own products), up to three, newest first. Why: the guides linked to the products, but the products did not link back, so the articles got no links from the pages people buy from. A scheduled post appears there by itself on its day.
- **Homepage, Contact and city pages** (`src/lib/seo/structured-data.ts`, `src/lib/site/contact.ts`): the business data now carries `geo`, the pin of the map in Website Settings. Why: search engines place the shop where the map on the contact page shows it.
- **Quote band of product and service pages** (`src/content/home.ts`): the sentence now also asks for a water report if the visitor has one. Why: the size and the treatment depend on the water, and a report makes the first answer better.
