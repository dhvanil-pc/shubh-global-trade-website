import { countWords, readPost, sourcesOf, type Block, type Inline } from "@/lib/blog/text";

/**
 * The writing checks of a post, from the owner's brief of 31 December 2026 and `.claude/skills/blog-article`. They
 * give advice in the form and never stop a save: only the owner decides when an article is ready. The words are for
 * the owner, so they say what to do, not what is wrong.
 */
export interface PostCheck {
  id: string;
  isMet: boolean;
  /** What a good article has. */
  text: string;
  /** What to do, while it is not met. */
  advice: string;
}

interface Draft {
  body: string;
  takeaways: string[];
  faqs: unknown[];
  relatedProductIds: string[];
  relatedServiceIds: string[];
  image: { alt: string } | null;
}

const WORDS = { least: 500, most: 2_000 } as const;
const PARAGRAPH_WORDS = 90;
/** Promises the website never makes, and prices, which it never shows (docs/source-facts.md). */
const PROMISES =
  /\b(?:warrant(?:y|ies)|guarant\w+|lifetime|cheapest|lowest price|best price|maintenance[- ]free|no maintenance|free (?:installation|service|visit|demo|test(?:ing)?|delivery))\b|\b100\s?%|(?:₹|\bRs\.?|\bINR)\s?\d/gi;
/** Marks that the text does not know, so they would stand on the page as they are typed. */
const STRAY_MARKS = /\*\*|__|\]\(|^#|^!!|<\/?[a-z]/i;
const EMOJI = /\p{Extended_Pictographic}/u;

const wordsOf = (content: Inline[]) => content.map(({ text }) => text).join("");
const linesOf = (block: Block): Inline[][] => {
  if (block.kind === "heading") return [block.content];
  if (block.kind === "list") return block.items;
  if (block.kind === "table") return block.rows.flat();
  if (block.kind === "flow") return block.steps;
  if (block.kind === "image") return [];
  return block.lines;
};
const quoted = (text: string) => `“${text.split(/\s+/).slice(0, 6).join(" ")}…”`;

export function postChecks(post: Draft): PostCheck[] {
  const blocks = readPost(post.body);
  const words = countWords(post.body);
  const firstWords = blocks.find(({ kind }) => kind !== "heading");
  const headings = blocks.filter((block) => block.kind === "heading" && block.level === 2).length;
  const longParagraph = blocks.find(
    (block) => block.kind === "paragraph" && countWords(block.lines.map(wordsOf).join(" ")) > PARAGRAPH_WORDS,
  );
  const links = blocks.flatMap(linesOf).flat();
  const ownLinks = new Set(
    links.flatMap((part) => (part.kind === "link" && part.href.startsWith("/") ? part.href : [])),
  );
  // Measured figures, not the 10 of "10 minutes": three digits or more, or a share or a content.
  const hasFigures = /\d{3,}|\d\s?(?:%|mg|ppm)/i.test(post.body.replace(/\]\([^)]*\)|\b20\d\d\b|,/g, ""));
  const plain = links.map(({ text }) => text);
  const stray =
    plain.find((text) => STRAY_MARKS.test(text.trim())) ??
    post.body.split(/\r?\n/).find((line) => /^(?:#(?!#)|#{4,})/.test(line.trim()));
  const promises = [...new Set([...post.body.matchAll(PROMISES)].map(([word]) => word.toLowerCase()))];
  const saysTds = /\bTDS\b/.test(post.body);
  const alt = post.image?.alt.trim() ?? "";

  return [
    {
      id: "answer",
      isMet: firstWords?.kind === "paragraph",
      text: "Starts with the answer, in a few plain words",
      advice:
        "Begin with a short paragraph that answers the question of the title, before any list or table.",
    },
    {
      id: "length",
      isMet: words >= WORDS.least && words <= WORDS.most,
      text: `${WORDS.least.toLocaleString("en-IN")} to ${WORDS.most.toLocaleString("en-IN")} words (now ${words.toLocaleString("en-IN")})`,
      advice:
        words < WORDS.least
          ? "Say enough to answer the question fully: what to check, what to do, and what to avoid."
          : "Readers on a phone stop early. Leave out what does not help, or make two articles.",
    },
    {
      id: "headings",
      isMet: headings >= 3,
      text: "Three or more part headings, so the article gets its contents",
      advice: "Add a heading for each part, written as the question it answers.",
    },
    {
      id: "paragraphs",
      isMet: !longParagraph,
      text: `Short paragraphs, none longer than ${PARAGRAPH_WORDS} words`,
      advice:
        longParagraph?.kind === "paragraph"
          ? `Split the paragraph that starts with ${quoted(wordsOf(longParagraph.lines[0]))}`
          : "",
    },
    {
      id: "takeaways",
      isMet: post.takeaways.length >= 3,
      text: "Three to five key takeaways",
      advice: "Write the points a reader should remember, one on each line, under Key Takeaways.",
    },
    {
      id: "questions",
      isMet: post.faqs.length >= 3 && post.faqs.length <= 6,
      text: "Three to six questions that readers really ask",
      advice:
        post.faqs.length > 6
          ? "Keep the six that people ask most; the others can become a part of the text."
          : "Add the questions customers ask you about this, each with a short answer, under Article FAQs.",
    },
    {
      id: "sources",
      isMet: !hasFigures || sourcesOf(blocks).length > 0,
      text: "Every figure has its source, with a link",
      advice:
        "Link the official report or standard that a figure comes from, with its name as the words of the link.",
    },
    {
      id: "links",
      isMet: ownLinks.size >= 2,
      text: "Links to two or more of our own pages",
      advice: "Link a product, a service or another article where it helps the reader, with the link button.",
    },
    {
      id: "related",
      isMet: post.relatedProductIds.length + post.relatedServiceIds.length > 0,
      text: "A related product or service is chosen",
      advice:
        "Choose them under Related Products or Related Services: the buttons of the article then name them.",
    },
    {
      id: "test",
      isMet: !saysTds || /\btest/i.test(post.body),
      text: "Says that a water test decides, where it speaks of TDS",
      advice: "TDS alone never shows that water is safe. Say when the water should be tested, and by whom.",
    },
    {
      id: "promises",
      isMet: promises.length === 0,
      text: "No promises or prices",
      advice: `Leave out ${promises.map((word) => `“${word}”`).join(", ")}: the website never promises a warranty, a time or a price.`,
    },
    {
      id: "marks",
      isMet: !stray && !EMOJI.test(post.body),
      text: "No marks or emoji that would show as typed",
      advice: stray
        ? `Look at ${quoted(stray.trim())}: use the buttons above the text for bold, links and boxes.`
        : "Leave out the emoji: the website uses words and its own icons.",
    },
    {
      id: "photo",
      isMet: alt.split(/\s+/).length >= 4,
      text: "The photo is described in a few words",
      advice: "Under Featured Image, say what the photo shows, for people who cannot see it and for Google.",
    },
  ];
}
