import { expect, test } from "@playwright/test";
import { postDateText, stateAfter } from "../../src/lib/admin/post-words";
import { changedAt, formatPostDate } from "../../src/lib/blog/dates";
import { cardFromRow, postFromRow, postToRow } from "../../src/lib/blog/rows";
import { postState } from "../../src/lib/blog/state";
import {
  arrangePosts,
  guidesFor,
  listHref,
  pageNumbers,
  readListQuery,
  relatedPosts,
} from "../../src/lib/blog/listing";
import { postChecks } from "../../src/lib/blog/checks";
import { searchWords } from "../../src/lib/blog/search-words";
import {
  contentsOf,
  countWords,
  pictureLine,
  picturesInText,
  readInline,
  readingMinutes,
  readPost,
  sourcesOf,
} from "../../src/lib/blog/text";
import { postRow } from "../support/website";
import { postSchema } from "../../src/schemas/blog";

const textOf = (body: string) =>
  readPost(body).map((block) => {
    const words = (parts: { text: string }[]) => parts.map(({ text }) => text).join("");
    if (block.kind === "heading") return `h${block.level} ${words(block.content)}`;
    if (block.kind === "list") return `${block.isOrdered ? "ol" : "ul"} ${block.items.map(words).join("|")}`;
    if (block.kind === "table")
      return `table ${block.rows.map((row) => row.map(words).join("|")).join(" / ")}`;
    if (block.kind === "image") return `image ${block.caption}`;
    if (block.kind === "flow") return `flow ${block.steps.map(words).join(" > ")}`;
    return `${block.kind === "paragraph" ? "p" : block.kind} ${block.lines.map(words).join("|")}`;
  });

test("the text of a post becomes headings, lists and paragraphs", () => {
  expect(textOf("One\ntwo\n\nThree\n## Four\n### Five\n- a\n\n- b\n1. c\n2) d\nSix")).toEqual([
    "p One|two",
    "p Three",
    "h2 Four",
    "h3 Five",
    "ul a|b",
    "ol c|d",
    "p Six",
  ]);
  expect(readPost("")).toEqual([]);
  // One # or five of them is no heading, and a price is no list.
  expect(textOf("# One\n\n1.5 litres")).toEqual(["p # One", "p 1.5 litres"]);
});

test("links lead to our pages or to safe addresses only", () => {
  expect(readInline("See [ours](/products) and **this**.")).toEqual([
    { kind: "text", text: "See " },
    { kind: "link", text: "ours", href: "/products" },
    { kind: "text", text: " and " },
    { kind: "bold", text: "this" },
    { kind: "text", text: "." },
  ]);
  expect(readInline("[a](https://example.com/x?y=1)")).toMatchObject([{ kind: "link" }]);
  for (const href of [
    "javascript:alert`1`",
    "//example.com",
    "http://example.com",
    "data:text/html,x",
    "https://",
  ])
    expect(
      readInline(`[a](${href})`).some(({ kind }) => kind === "link"),
      href,
    ).toBe(false);
});

test("a post is a draft, scheduled or live", () => {
  const now = Date.parse("2027-01-01T03:30:00Z");
  const at = (publishAt: string | null, isPublished = true) => postState({ isPublished, publishAt }, now);
  expect(at("2027-01-01T03:30:00Z")).toBe("live");
  expect(at("2027-01-01T03:30:01Z")).toBe("scheduled");
  expect(at("2026-01-01T00:00:00Z", false)).toBe("draft");
  expect(at(null)).toBe("live");
  expect(stateAfter({ isDue: false }, true)).toBe("scheduled");
  expect(stateAfter({ isDue: true }, true)).toBe("live");
  expect(stateAfter({ isDue: true }, false)).toBe("draft");
  expect(postDateText("draft", null)).toBe("Only you can see it");
});

test("a draft may be half written, a live post must be complete", () => {
  const draft = {
    name: "A post",
    slug: "a-post",
    shortDescription: "",
    body: "",
    image: null,
    isPublished: false,
    publishAt: null,
    categoryId: null,
    author: "",
    takeaways: [],
    faqs: [],
    relatedProductIds: [],
    relatedServiceIds: [],
    relatedPostIds: [],
    seoTitle: null,
    seoDescription: "",
    shareImage: null,
    canonicalUrl: "",
    isFeatured: false,
  };
  expect(postSchema.parse(draft)).toMatchObject({ author: null, seoDescription: null, canonicalUrl: null });
  expect(postSchema.safeParse(draft).success).toBe(true);
  const { error } = postSchema.safeParse({ ...draft, isPublished: true });
  expect(error?.issues.map(({ path }) => path[0])).toEqual(["shortDescription", "body", "image"]);
  expect(postSchema.safeParse({ ...draft, publishAt: "" }).success).toBe(false);
  const ready = {
    ...draft,
    isPublished: true,
    shortDescription: "s",
    body: "b",
    image: { src: "/images/a.webp", alt: "a", width: 3, height: 2 },
  };
  const isRight = (values: object) => postSchema.safeParse({ ...ready, ...values }).success;
  expect([0, 1, 2, 3, 5, 6].map((count) => isRight({ takeaways: Array(count).fill("A point") }))).toEqual([
    true,
    false,
    false,
    true,
    true,
    false,
  ]);
  expect(isRight({ canonicalUrl: "https://example.com/a" })).toBe(true);
  for (const canonicalUrl of ["http://example.com", "example.com", "javascript:x", "https://"])
    expect(isRight({ canonicalUrl }), canonicalUrl).toBe(false);
});

test("a post survives the way to the database and back, and dates are Indian dates", () => {
  const row = {
    id: "1",
    slug: "a",
    name: "A",
    short_description: "s",
    body: "b",
    image: { src: "/images/a.webp", alt: "a", width: 3, height: 2 },
    category_id: "c",
    author: "A Person",
    takeaways: ["one"],
    faqs: [{ question: "q", answer: "a" }],
    related_product_ids: ["p"],
    related_service_ids: [],
    related_post_ids: ["o"],
    seo_title: "t",
    seo_description: null,
    share_image: null,
    canonical_url: null,
    is_featured: true,
    is_published: true,
    publish_at: "2026-12-31T20:00:00+00:00",
    word_count: 1,
  };
  const { id, word_count, ...saved } = row;
  expect([id, word_count]).toEqual(["1", 1]);
  expect(postToRow(postFromRow(row))).toEqual(saved);
  expect(formatPostDate(row.publish_at)).toBe("1 January 2027");
  // Saved before its date: the day it went live counts. Changed later: the change counts.
  expect(changedAt({ publishAt: "2027-01-02T00:00:00Z", updatedAt: "2027-01-01T00:00:00Z" })).toContain(
    "01-02",
  );
  expect(changedAt({ publishAt: "2027-01-02T00:00:00Z", updatedAt: "2027-01-05T00:00:00Z" })).toContain(
    "01-05",
  );
  expect(readingMinutes(610)).toBe(3);
  expect(readingMinutes(0)).toBe(1);
});

test("headings get addresses of their own, and a long post a list of contents", () => {
  const blocks = readPost(
    "## What is TDS?\n\nWords.\n\n## What is TDS?\n\n### Small\n\n## ???\n\n## **Bold** one",
  );
  const ids = blocks.flatMap((block) => (block.kind === "heading" ? block.id : []));
  expect(ids).toEqual(["what-is-tds", "what-is-tds-2", "small", "part", "bold-one"]);
  expect(contentsOf(blocks)).toEqual([
    { id: "what-is-tds", text: "What is TDS?" },
    { id: "what-is-tds-2", text: "What is TDS?" },
    { id: "part", text: "???" },
    { id: "bold-one", text: "Bold one" },
  ]);
  expect(contentsOf(readPost("## One\n\n## Two"))).toEqual([]);
});

test("tables, quotes, boxes and pictures are read from their marks", () => {
  expect(
    textOf("| A | B |\n|---|---|\n| 1 | **2** |\n| 3 |\n\n> Said\n> so\n\n!! Mind this\n\nAfter | that"),
  ).toEqual(["table A|B / 1|2 / 3|", "quote Said|so", "note Mind this", "p After | that"]);
  const line = pictureLine({ src: "/images/x.webp", alt: "A [tap]", width: 1200, height: 800 }, 'The "tap"');
  expect(line).toBe('![A  tap](/images/x.webp 1200x800 "The  tap")');
  expect(readPost(line)).toEqual([
    {
      kind: "image",
      image: { src: "/images/x.webp", alt: "A  tap", width: 1200, height: 800 },
      caption: "The  tap",
    },
  ]);
  expect(picturesInText(`Words\n\n${line}`)).toHaveLength(1);
  // A picture of another website stays words, so nobody else can count our visitors.
  expect(textOf("![x](https://example.com/x.webp 10x10)")[0]).toMatch(/^p /);
  // The words count and the marks do not, as in the database.
  expect(countWords(`## One two\n\n- three\n\n| four | five |\n|---|---|\n\n!! six\n\n${line}`)).toBe(6);
});

test("a box that warns and a flow of steps are read from the box mark, and old boxes stay boxes", () => {
  expect(
    textOf(
      "!! Mind this\n\n!! **Warning:** hot\n!! and heavy\n!! Careful: wet floor\n\n!! Flow: Tap | **Softener** | RO purifier\n!! After",
    ),
  ).toEqual([
    "note Mind this",
    "warning Warning: hot|and heavy",
    "warning Careful: wet floor",
    "flow Tap > Softener > RO purifier",
    "note After",
  ]);
  // One step is no flow, and no more than six fit beside each other.
  expect(textOf("!! Flow: only one")).toEqual(["note Flow: only one"]);
  expect(textOf("!! Flow: 1 | 2 | 3 | 4 | 5 | 6 | 7")).toEqual(["flow 1 > 2 > 3 > 4 > 5 > 6"]);
  // "Warning" inside a sentence does not make a warning.
  expect(textOf("!! No warning here")).toEqual(["note No warning here"]);
  // The database counts these words as it always did: the mark is left out, the words stay.
  expect(countWords("!! Flow: Tap | RO\n\n!! Warning: hot")).toBe(5);
});

test("the sources of a post are its links to other websites, once each, named by their first link", () => {
  const blocks = readPost(
    [
      "The [Indian standard](https://www.bis.gov.in/is-10500) and [our softeners](/products/water-softener).",
      "| Place | Source |",
      "| --- | --- |",
      "| Gandhinagar | [Central Ground Water Board](https://cgwb.gov.in/report.pdf) |",
      "",
      "- Again the [same standard](https://www.bis.gov.in/is-10500)",
    ].join("\n"),
  );
  expect(sourcesOf(blocks)).toEqual([
    { href: "https://www.bis.gov.in/is-10500", text: "Indian standard", host: "bis.gov.in" },
    { href: "https://cgwb.gov.in/report.pdf", text: "Central Ground Water Board", host: "cgwb.gov.in" },
  ]);
  expect(sourcesOf(readPost("No links at all, and [one of ours](/blog)."))).toEqual([]);
});

const live = (number: number, values: Record<string, unknown> = {}) =>
  cardFromRow({ ...postRow(number, values), word_count: 200 });
const group = (number: number) => ({
  id: `g${number}`,
  slug: `g-${number}`,
  name: `Group ${number}`,
  description: "",
  sortOrder: number,
});

test("the list follows the number of posts, and shows each post once", () => {
  const shape = (count: number, page = 1, values: Record<number, Record<string, unknown>> = {}) => {
    const posts = Array.from({ length: count }, (_, index) => live(count - index, values[count - index]));
    const listing = arrangePosts({
      posts,
      categories: [],
      query: { q: "", category: "", page },
      matches: null,
    });
    if (!listing) return null;
    const shown = [...(listing.lead ? [listing.lead] : []), ...listing.cards].map(({ id }) => id);
    expect(new Set(shown).size).toBe(shown.length);
    const { lead, cards, columns, hasTools, pages } = listing;
    return [lead?.name ?? null, cards.length, columns, hasTools, pages];
  };
  expect(shape(0)).toEqual([null, 0, 3, false, 1]);
  expect(shape(1)).toEqual(["Test Post 1", 0, 3, false, 1]);
  expect(shape(2)).toEqual([null, 2, 2, false, 1]);
  expect(shape(3)).toEqual([null, 3, 3, false, 1]);
  expect(shape(4)).toEqual(["Test Post 4", 3, 3, false, 1]);
  expect(shape(5)).toEqual(["Test Post 5", 4, 2, false, 1]);
  expect(shape(9)).toEqual(["Test Post 9", 8, 3, false, 1]);
  expect(shape(10)).toEqual(["Test Post 10", 9, 3, true, 1]);
  expect(shape(20)).toEqual(["Test Post 20", 9, 3, true, 3]);
  // The large one stands on the first page only, and nothing is missing at the end.
  expect(shape(20, 3)).toEqual([null, 1, 3, true, 3]);
  expect(shape(20, 4)).toBeNull();
  // The owner's choice wins over the newest.
  expect(shape(12, 1, { 3: { is_featured: true } })).toEqual(["Test Post 3", 9, 3, true, 2]);
});

test("a search and a category narrow the list, and stand in its address", () => {
  const posts = Array.from({ length: 12 }, (_, index) =>
    live(12 - index, { category_id: index < 3 ? "g1" : index < 6 ? "g2" : null }),
  );
  const categories = [group(1), group(2), group(3)];
  const list = (query: object, matches: Set<string> | null = null) =>
    arrangePosts({ posts, categories, query: { q: "", category: "", page: 1, ...query }, matches });
  // Only groups with something to read.
  expect(list({})?.categories.map(({ name }) => name)).toEqual(["Group 1", "Group 2"]);
  expect(list({ category: "g-2" })).toMatchObject({ found: 3, lead: null, isNarrowed: true, hasTools: true });
  expect(list({ category: "none" })).toMatchObject({ found: 0, cards: [] });
  expect(list({ q: "x" }, new Set([posts[0].id, posts[4].id]))).toMatchObject({ found: 2, columns: 2 });
  expect(list({ q: "x", category: "g-1" }, new Set([posts[0].id, posts[4].id]))).toMatchObject({ found: 1 });

  expect(readListQuery({})).toEqual({ q: "", category: "", page: 1 });
  expect(readListQuery({ q: [" hard water ", "x"], page: "2" })).toEqual({
    q: "hard water",
    category: "",
    page: 2,
  });
  for (const page of ["0", "-1", "1.5", "two", "99999"]) expect(readListQuery({ page }), page).toBeNull();
  expect(listHref("/blog", { q: "", category: "", page: 1 })).toBe("/blog");
  expect(listHref("/blog", { q: "a&b", category: "g-1", page: 2 })).toBe("/blog?q=a%26b&category=g-1&page=2");
  expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
  expect(pageNumbers(5, 12)).toEqual([1, null, 4, 5, 6, null, 12]);
  // Nothing that means something to the database is left.
  expect(searchWords(`RO, "pump").or(body.ilike.*%_ પાણી`)).toEqual([
    "ro",
    "pump",
    "or",
    "body",
    "ilike",
    "પાણી",
  ]);
});

test("related posts: chosen by hand first, then the same category, then the same products", () => {
  const posts = [
    live(1, { category_id: "g1", related_product_ids: ["p1"] }),
    live(2, { category_id: "g2", related_product_ids: ["p1"] }),
    live(3, { category_id: "g1" }),
    live(4, { category_id: "g2" }),
    live(5, { category_id: "g1" }),
  ];
  const next = (relatedPostIds: string[]) =>
    relatedPosts({ ...posts[0], relatedPostIds }, posts).map(({ name }) => name.at(-1));
  expect(next([])).toEqual(["3", "5", "2"]);
  // The post itself, and one that is not live, are left out.
  expect(next([posts[3].id, posts[0].id, "gone"])).toEqual(["4", "3", "5"]);
  expect(relatedPosts({ ...live(9), relatedPostIds: [] }, posts)).toEqual([]);
});

test("the page of a product or service lists up to three posts about it, newest first", () => {
  const posts = [
    live(5, { related_product_ids: ["p1"] }),
    live(4, { related_service_ids: ["s1"] }),
    live(3),
    live(2, { related_product_ids: ["p2", "p1"] }),
    live(1, { related_product_ids: ["p1"] }),
  ];
  const names = (ids: string[]) => guidesFor(posts, ids).map(({ name }) => name.at(-1));
  expect(names(["p1"])).toEqual(["5", "2", "1"]);
  // A service also counts the posts about its products, and three are enough.
  expect(names(["s1", "p1"])).toEqual(["5", "4", "2"]);
  expect(names(["p3"])).toEqual([]);
});

test("the writing checks say what a reader would miss, and a complete article meets all of them", () => {
  const sentence =
    "says what to check and what to do, in short plain sentences for a reader who is new to this.";
  const paragraph = (index: number) => `Part ${index} ${sentence} `.repeat(4).trim();
  const complete = {
    body: [
      "The answer first, in a few plain words.",
      ...[1, 2, 3].flatMap((index) => [`## Question ${index}?`, paragraph(index), paragraph(index + 3)]),
      "A water test decides. Groundwater had 1,072 mg/L ([Central Ground Water Board](https://cgwb.gov.in/r.pdf)).",
      "See [our softeners](/products/water-softener) and [the RO plants](/products/ro-plant).",
    ].join("\n\n"),
    takeaways: ["One", "Two", "Three"],
    faqs: [{}, {}, {}, {}],
    relatedProductIds: ["p"],
    relatedServiceIds: [],
    image: { alt: "A softener beside a water tank" },
  };
  const unmet = (values: Partial<typeof complete>) =>
    postChecks({ ...complete, ...values })
      .filter(({ isMet }) => !isMet)
      .map(({ id }) => id);
  expect(unmet({})).toEqual([]);
  // A heading may come first; the first words under it are the answer, not a list.
  expect(unmet({ body: "## First a heading\n\n- Then a list" })).toEqual(
    expect.arrayContaining(["answer", "length", "headings", "links"]),
  );
  expect(unmet({ body: `${complete.body}\n\nTDS was 1,200.`.replace("A water test decides. ", "") })).toEqual(
    ["test"],
  );
  expect(unmet({ body: complete.body.replace(/\(\[Central[^)]*\)\)/, "") })).toEqual(["sources"]);
  expect(unmet({ body: `${complete.body}\n\nA lifetime warranty at Rs 5,000.` })).toEqual(["promises"]);
  expect(unmet({ body: `${complete.body}\n\nSafe water 💧\n\n# Big` })).toEqual(["marks"]);
  expect(unmet({ body: `${complete.body}\n\n${paragraph(9).repeat(2)}` })).toEqual(["paragraphs"]);
  expect(unmet({ takeaways: [], faqs: [], relatedProductIds: [], image: { alt: "Photo" } })).toEqual([
    "takeaways",
    "questions",
    "related",
    "photo",
  ]);
});
