/**
 * The text of a post as the owner types it, and what it means. Only a few marks, so that nobody has to learn a
 * language and no package is needed:
 *
 *   ## Heading          a heading, ### a smaller one
 *   - Point             a list, 1. a list with numbers
 *   **words**           bold
 *   [words](/products)  a link to a page of the website, or to an address that starts with https://
 *
 * An empty line starts a new paragraph. The parts are drawn by React, so nothing typed here can become code.
 */
export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "link"; text: string; href: string };

export type Block =
  | { kind: "heading"; level: 2 | 3; content: Inline[] }
  | { kind: "list"; isOrdered: boolean; items: Inline[][] }
  /** Each line of a paragraph stands on a line of its own. */
  | { kind: "paragraph"; lines: Inline[][] };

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

export function readPost(body: string): Block[] {
  const blocks: Block[] = [];
  let isNewPart = true;
  for (const line of body.split(/\r?\n/).map((text) => text.trim())) {
    if (!line) {
      isNewPart = true;
      continue;
    }
    const last = blocks.at(-1);
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const item = /^(?:[-*•]|(\d{1,2})[.)])\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push({
        kind: "heading",
        level: heading[1].length === 2 ? 2 : 3,
        content: readInline(heading[2]),
      });
      isNewPart = true;
      continue;
    }
    if (item) {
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

/** Without the marks and the addresses of links. */
const plainText = (body: string) => body.replace(MARKS, "$1$2").replace(/^(?:#{2,3}|[-*•])\s+/gm, "");

/** How long it takes to read, at 200 words a minute. */
export const readingMinutes = (body: string) =>
  Math.max(1, Math.round(plainText(body).split(/\s+/).filter(Boolean).length / 200));
