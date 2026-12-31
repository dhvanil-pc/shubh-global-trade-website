import { slugify } from "@/lib/slugify";
import type { SizedImage } from "@/types/site";

/**
 * The text of a post as the owner types it, and what it means. Only a few marks, so that nobody has to learn a
 * language and no package is needed:
 *
 *   ## Heading                              a heading, ### a smaller one
 *   - Point                                 a list, 1. a list with numbers
 *   **words**                               bold
 *   [words](/products)                      a link to a page of the website, or to an address that starts with https://
 *   | Name | Value |                        a table; its first line is the heading
 *   > Words                                 a quote
 *   !! Words                                a box with something important
 *   !! Warning: Words                       a box that warns; also "Careful:" or "Caution:", which stay as they are
 *   !! Flow: Tap | Softener | RO purifier   how the water goes, step by step, drawn as boxes with arrows
 *   ![what is in it](address 1600x900 "x")  a picture, with its size and the words below it. The panel writes this line.
 *
 * An empty line starts a new paragraph. The parts are drawn by React, so nothing typed here can become code.
 * The warning and the flow start with "!!" like the box, so the database counts their words the same way.
 */
export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "link"; text: string; href: string };

export type Block =
  /** The id is the address of this part of the page. No two are the same. */
  | { kind: "heading"; level: 2 | 3; id: string; content: Inline[] }
  | { kind: "list"; isOrdered: boolean; items: Inline[][] }
  /** Each line of a paragraph stands on a line of its own. A warning starts with the word that says so. */
  | { kind: "paragraph" | "quote" | "note" | "warning"; lines: Inline[][] }
  /** Two to six steps, in their order. */
  | { kind: "flow"; steps: Inline[][] }
  /** The first row is the heading. Every row has as many cells as that one. */
  | { kind: "table"; rows: Inline[][][] }
  | { kind: "image"; image: SizedImage; caption: string };

const MARKS = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^()\s]+)\)/g;
/** A page of this website, or a safe address elsewhere. Anything else stays plain words. */
const isAddress = (href: string) =>
  /^\/(?!\/)[\w/#?=&.-]*$/.test(href) || (href.startsWith("https://") && URL.canParse(href));

export function readInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let end = 0;
  const addText = (words: string) => words && parts.push({ kind: "text", text: words });
  for (const match of text.matchAll(MARKS)) {
    const [whole, bold, words, href] = match;
    addText(text.slice(end, match.index));
    if (bold) parts.push({ kind: "bold", text: bold });
    else if (isAddress(href)) parts.push({ kind: "link", text: words, href });
    else addText(words);
    end = match.index + whole.length;
  }
  addText(text.slice(end));
  return parts;
}

/** Only pictures that ship with the website or were added in the panel. The server checks the host when saving. */
const PICTURE =
  /^!\[([^\]]*)\]\((\/images\/[\w./-]+|https?:\/\/[^/\s]+\/storage\/v1\/object\/public\/catalog\/[\w./-]+)\s+(\d{2,5})x(\d{2,5})(?:\s+"([^"]*)")?\)$/;

function readPicture(line: string): { image: SizedImage; caption: string } | null {
  const match = PICTURE.exec(line);
  if (!match) return null;
  const [, alt, src, width, height, caption = ""] = match;
  return { image: { src, alt, width: Number(width), height: Number(height) }, caption };
}

/** The line that stands for a picture in the text. Signs that would end it early are left out of the words. */
export const pictureLine = ({ src, alt, width, height }: SizedImage, caption: string) =>
  `![${alt.replace(/[[\]\n]/g, " ").trim()}](${src} ${width}x${height}${caption ? ` "${caption.replace(/["\n]/g, " ").trim()}"` : ""})`;

/** Every picture in a text, for the checks and the cleaning up in the panel. */
export const picturesInText = (body: string): SizedImage[] =>
  body.split(/\r?\n/).flatMap((line) => readPicture(line.trim())?.image ?? []);

const isTableLine = (line: string) => /^\|.*\|$/.test(line) && line.length > 2;
/** "|---|---|" only says that the line above it is the heading, which the first line always is. */
const isRuler = (line: string) => /^[|\s:-]+$/.test(line);
const readCells = (line: string) =>
  line
    .slice(1, -1)
    .split("|")
    .map((cell) => readInline(cell.trim()));

/** A box whose words start with one of these warns. The word stays, in bold if it was typed so. */
const WARNING = /^(?:\*\*)?(?:warning|careful|caution)\b/i;
/** "Flow:" and the steps, with "|" between them. More than six do not fit beside each other. */
const FLOW = /^flow:\s*(.+\|.+)$/i;
const MAX_STEPS = 6;

/** Lines that stand together under one mark. */
const BOXES = [
  { kind: "quote", mark: /^>\s*(.+)$/ },
  { kind: "note", mark: /^!!\s+(.+)$/ },
] as const;

export function readPost(body: string): Block[] {
  const blocks: Block[] = [];
  const ids = new Set<string>();
  const newId = (words: string) => {
    const name = slugify(words) || "part";
    let id = name;
    for (let number = 2; ids.has(id); number += 1) id = `${name}-${number}`;
    ids.add(id);
    return id;
  };
  let isNewPart = true;
  for (const line of body.split(/\r?\n/).map((text) => text.trim())) {
    if (!line) {
      isNewPart = true;
      continue;
    }
    const last = blocks.at(-1);
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const item = /^(?:[-*•]|(\d{1,2})[.)])\s+(.+)$/.exec(line);
    const picture = readPicture(line);
    const box = BOXES.map(({ kind, mark }) => ({ kind, words: mark.exec(line)?.[1] })).find(
      ({ words }) => words,
    );
    if (heading) {
      const content = readInline(heading[2]);
      const id = newId(content.map(({ text }) => text).join(""));
      blocks.push({ kind: "heading", level: heading[1].length === 2 ? 2 : 3, id, content });
      isNewPart = true;
      continue;
    }
    if (picture) {
      blocks.push({ kind: "image", ...picture });
      isNewPart = true;
      continue;
    }
    if (isTableLine(line)) {
      const isSame = last?.kind === "table" && !isNewPart;
      if (!isRuler(line)) {
        if (!isSame) blocks.push({ kind: "table", rows: [readCells(line)] });
        else {
          const cells = readCells(line);
          last.rows.push(last.rows[0].map((_, index) => cells[index] ?? []));
        }
      }
    } else if (box?.words) {
      const steps =
        box.kind === "note"
          ? FLOW.exec(box.words)?.[1]
              .split("|")
              .map((step) => step.trim())
          : [];
      const kind =
        box.kind === "note" && (WARNING.test(box.words) || (last?.kind === "warning" && !isNewPart))
          ? "warning"
          : box.kind;
      if (steps && steps.filter(Boolean).length >= 2)
        blocks.push({ kind: "flow", steps: steps.filter(Boolean).slice(0, MAX_STEPS).map(readInline) });
      else if (last?.kind === kind && !isNewPart && !(kind === "warning" && WARNING.test(box.words)))
        last.lines.push(readInline(box.words));
      else blocks.push({ kind, lines: [readInline(box.words)] });
    } else if (item) {
      const isOrdered = item[1] !== undefined;
      // Points with an empty line between them still belong to one list.
      if (last?.kind === "list" && last.isOrdered === isOrdered) last.items.push(readInline(item[2]));
      else blocks.push({ kind: "list", isOrdered, items: [readInline(item[2])] });
    } else if (last?.kind === "paragraph" && !isNewPart) last.lines.push(readInline(line));
    else blocks.push({ kind: "paragraph", lines: [readInline(line)] });
    isNewPart = false;
  }
  return blocks;
}

/** A table of contents helps from this many headings on. */
const CONTENTS_FROM = 3;

/** The headings of a post for its table of contents. Empty when the post is too short to need one. */
export function contentsOf(blocks: Block[]): { id: string; text: string }[] {
  const headings = blocks.flatMap((block) =>
    block.kind === "heading" && block.level === 2
      ? [{ id: block.id, text: block.content.map(({ text }) => text).join("") }]
      : [],
  );
  return headings.length >= CONTENTS_FROM ? headings : [];
}

/** The words of a text without its marks. The database counts the same way, see "word_count" in 1_schema.sql. */
export const countWords = (body: string) =>
  body
    .replace(/(^|\n)[ \t]*(#{2,3}|[-*•>]|!!)[ \t]+|\||-{3,}|!\[[^\]]*\]\([^)]*\)/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

/** How long it takes to read, at 200 words a minute. */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 200));

/**
 * Every address outside this website that a text links to, once, in its order: the sources of the post, listed at its
 * end. The words of the first link to an address name it, so they should be the name of the source.
 */
export function sourcesOf(blocks: Block[]): { href: string; text: string; host: string }[] {
  const lines = blocks.flatMap((block): Inline[][] => {
    if (block.kind === "heading") return [block.content];
    if (block.kind === "list") return block.items;
    if (block.kind === "table") return block.rows.flat();
    if (block.kind === "flow") return block.steps;
    if (block.kind === "image") return [];
    return block.lines;
  });
  const sources = new Map<string, { href: string; text: string; host: string }>();
  for (const part of lines.flat()) {
    if (part.kind !== "link" || !part.href.startsWith("https://") || sources.has(part.href)) continue;
    sources.set(part.href, {
      href: part.href,
      text: part.text,
      host: new URL(part.href).hostname.replace(/^www\./, ""),
    });
  }
  return [...sources.values()];
}
