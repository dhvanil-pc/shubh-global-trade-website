---
name: blog-article
description: Write, improve or check a blog article for the Shubh Global Trade site. Use for every new article, every rewrite and every review of a draft, so all of them meet the same standard without the owner repeating it.
---

The standard comes from the owner's brief of 31 December 2026. `postChecks()` in `src/lib/blog/checks.ts` tests most of it and shows the result as "Writing checks" in the post form. Meeting the checks is the minimum, not the goal.

## Before writing

1. One article answers one question that people really search for. Write the question down in their words, for example "RO or water softener: which one does my home need?".
2. Check that no other article answers it already (`/blog` and the list in SGT Admin). Where two touch, one owns the topic and the other links to it. Owners now: TDS figures and what they mean (`what-is-tds-in-water`); the choice between RO and a softener (`ro-or-water-softener`); bathroom signs and cleaning (`hard-water-in-the-bathroom`); filter times and signs of wear (`when-to-change-ro-filters-and-membrane`); faults (`ro-purifier-not-working`); the size sum (`ro-plant-capacity-lph-guide`), which the school article uses; reject water (`ro-reject-water`); pressure in the house (`low-water-pressure-in-the-bathroom`).
3. Every fact comes from `docs/source-facts.md` (our products, services and company) or from an official source that was read for this article: the Indian standard IS 10500 (with its amendments: iron is 1.0 mg/L since 2015), the Central Ground Water Board, WHO, the city or AUDA, a government rule. Name the year of every measured figure. No source that was read, no figure.
4. Never invent jobs, clients, visits, prices, brands, service times, results or reviews. A price only where the owner gave it for the website; until then, none.

## Writing

- The title is the question or its answer, in sentence case, up to about 60 letters. The address (slug) never changes after the article is live.
- Open with the answer in one or two plain sentences. A heading may stand above it, a list or table may not.
- Write for a reader who has never heard of RO, TDS or a membrane: short sentences, everyday words, one word for one thing. Say what a technical word means the first time it appears: "a membrane, the very fine filter that holds back the salts".
- Paragraphs of one to four sentences, never more than 90 words. A part heading every 150 to 300 words, written as the question that part answers.
- Honest limits: say what a product cannot do, and when a reader does not need it. TDS never shows that water is safe; a water test decides. Acceptable and permissible limits are two different things: say both where it matters.
- No promises: no warranty length, time, "free", "best", "guaranteed" or "100%". No emoji, exclamation marks, filler ("in today's world", "it is important to note", "look no further") or keyword lists.
- Local where it is true: Ahmedabad, Gandhinagar and Gujarat with their own facts and sources, never a place name dropped in to rank.

## Parts of an article

Choose what the question needs; never all of them. Buttons above the text in the post form put each one in.

| Part | Mark | When |
| --- | --- | --- |
| Part heading, small heading | `## `, `### ` | Every article, three or more part headings (they make the contents) |
| Table | `\| a \| b \|` | Comparisons, signs and causes, limits. Three columns or more become blocks on a phone |
| Box | `!! ` | One thing a reader must not miss |
| Warning | `!! Warning: ` | A risk to health, safety or money |
| Steps | `!! Flow: A \| B \| C` | The way water goes through a system, two to six steps |
| Numbered list | `1. ` | Steps a reader does in order |
| Link | `[words](/products/...)` | Two or more of our own pages, and the official source of every figure, with its name as the words |

The sources at the end of the article are made from its links to other websites. The first link to an address names it, so its words are the name of the source.

## Around the text (post form)

- Summary: one or two sentences that answer the question, up to 300 letters.
- Featured image: 16:9, WebP, a name that says what it shows, and a description of four words or more. A made picture never stands for our own job.
- Key takeaways: three to five points that a reader who reads only these would still act on correctly.
- Article FAQs: three to six questions that customers really ask about the topic, each answered in two to four sentences, without repeating a part of the text word for word. They are not given FAQPage data.
- Related products, services and articles: those the article names, so its buttons and cards lead on.
- SEO title up to about 60 letters with the main words first; description of 120 to 160 letters that says what the reader gets. Not the same as another page.

## Before it goes live

1. All writing checks are met, or there is a reason why one does not apply.
2. Read the article on a phone (390px) in the preview: no table runs off the side, nothing stands as a mark.
3. The owner reads it. Nothing goes live without that.
4. A new article in a series waits for its date (Indian time). An article that has been changed after it was live gets a new "updated" date by itself.
