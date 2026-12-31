import { expect, test } from "@playwright/test";
import { postDateText, stateAfter } from "../../src/lib/admin/post-words";
import { changedAt, formatPostDate } from "../../src/lib/blog/dates";
import { postFromRow, postToRow } from "../../src/lib/blog/rows";
import { postState } from "../../src/lib/blog/state";
import { middleOf, readInline, readingMinutes, readPost } from "../../src/lib/blog/text";
import { postSchema } from "../../src/schemas/blog";

const textOf = (body: string) =>
  readPost(body).map((block) => {
    const words = (parts: { text: string }[]) => parts.map(({ text }) => text).join("");
    if (block.kind === "heading") return `h${block.level} ${words(block.content)}`;
    if (block.kind === "list") return `${block.isOrdered ? "ol" : "ul"} ${block.items.map(words).join("|")}`;
    return `p ${block.lines.map(words).join("|")}`;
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
  };
  expect(postSchema.safeParse(draft).success).toBe(true);
  const { error } = postSchema.safeParse({ ...draft, isPublished: true });
  expect(error?.issues.map(({ path }) => path[0])).toEqual(["shortDescription", "body", "image"]);
  expect(postSchema.safeParse({ ...draft, publishAt: "" }).success).toBe(false);
});

test("a post survives the way to the database and back, and dates are Indian dates", () => {
  const row = {
    id: "1",
    slug: "a",
    name: "A",
    short_description: "s",
    body: "b",
    image: { src: "/images/a.webp", alt: "a", width: 3, height: 2 },
    seo_title: null,
    seo_description: null,
    is_published: true,
    publish_at: "2026-12-31T20:00:00+00:00",
  };
  const { id, seo_title, seo_description, ...saved } = row;
  expect([id, seo_title, seo_description]).toEqual(["1", null, null]);
  expect(postToRow(postFromRow(row))).toEqual(saved);
  expect(formatPostDate(row.publish_at)).toBe("1 January 2027");
  // Saved before its date: the day it went live counts. Changed later: the change counts.
  expect(changedAt({ publishAt: "2027-01-02T00:00:00Z", updatedAt: "2027-01-01T00:00:00Z" })).toContain(
    "01-02",
  );
  expect(changedAt({ publishAt: "2027-01-02T00:00:00Z", updatedAt: "2027-01-05T00:00:00Z" })).toContain(
    "01-05",
  );
  expect(readingMinutes("word ".repeat(610))).toBe(3);
  expect(readingMinutes("")).toBe(1);
});

test("the middle of a post is a heading near it, or else a paragraph, never inside a list", () => {
  const at = (body: string) => middleOf(readPost(body));
  const words = "Some words about water. ".repeat(10);
  // The heading nearest to the middle: the second one of three parts.
  expect(at(`${words}\n## One\n${words}\n## Two\n${words}\n## Three\n${words}`)).toBe(3);
  // A heading at the very end is no middle: the first paragraph of the second half is.
  expect(at(`${words}\n\n${words}\n\n${words}\n\n${words}\n## Sources\nOne.`)).toBe(2);
  // A list stays with the words above it.
  expect(at(`${words}\n\n${words}\n- a\n- b\n\n${words}`)).toBe(3);
  // Too short for a middle: after everything.
  expect(at("One paragraph.")).toBe(1);
  expect(at("")).toBe(0);
});
