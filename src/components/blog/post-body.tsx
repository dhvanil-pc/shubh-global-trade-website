import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Droplet, Info, TriangleAlert } from "lucide-react";
import { externalProps } from "@/components/shared/social-links";
import type { Block, Inline } from "@/lib/blog/text";
import { cn } from "@/lib/utils";

interface PostBodyProps {
  blocks: Block[];
  /** False for a page that is hidden now. Its link stays as plain words. */
  isOpen?: (href: string) => boolean;
  /** In the panel, where the pages behind the links are not loaded ahead. */
  isPreview?: boolean;
}

type DrawInline = (content: Inline[]) => React.ReactNode;

/** The text of a post. The live preview in the panel draws it with the same part. */
export function PostBody({ blocks, isOpen = () => true, isPreview = false }: PostBodyProps) {
  const inline: DrawInline = (content) =>
    content.map((part, index) => <Words key={index} part={part} isOpen={isOpen} isPreview={isPreview} />);
  // The first words say what the article is about, so they are a little larger.
  const lead = blocks.findIndex(({ kind }) => kind !== "heading");
  return (
    <div className="space-y-4 text-post text-pretty wrap-anywhere text-ink md:space-y-5">
      {blocks.map((block, index) => (
        <Part key={index} block={block} inline={inline} isPreview={isPreview} isLead={index === lead} />
      ))}
    </div>
  );
}

interface PartProps {
  block: Block;
  inline: DrawInline;
  isPreview: boolean;
  isLead: boolean;
}

function Part({ block, inline, isPreview, isLead }: PartProps) {
  if (block.kind === "heading")
    return block.level === 2 ? (
      // It gets the focus after a press in the contents, for the keyboard. No line around it: it cannot be pressed.
      <h2
        id={block.id}
        tabIndex={-1}
        className="outline-none! text-post-h2 leading-[1.25] not-first:mt-9 md:not-first:mt-13"
      >
        {inline(block.content)}
      </h2>
    ) : (
      <h3 id={block.id} className="pt-1.5 text-h3 md:pt-2">
        {inline(block.content)}
      </h3>
    );
  if (block.kind === "table") return <Table rows={block.rows} inline={inline} />;
  if (block.kind === "image") {
    const { src, alt, width, height } = block.image;
    return (
      <figure>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          unoptimized={isPreview}
          sizes="(min-width: 1280px) 760px, (min-width: 1024px) 63vw, 92vw"
          className="h-auto w-full rounded-raised bg-stage"
        />
        {block.caption && (
          <figcaption className="mt-2 text-[0.9375rem] leading-snug text-slate">{block.caption}</figcaption>
        )}
      </figure>
    );
  }
  if (block.kind === "note" || block.kind === "warning") {
    // The same box; the drawing tells the two apart, and a warning starts with the word that says so.
    const Icon = block.kind === "warning" ? TriangleAlert : Info;
    return (
      <div className="flex gap-3 rounded-raised bg-stage p-[min(1rem,4.5vw)] md:gap-3.5 md:p-5">
        <Icon
          aria-hidden
          className={cn(
            "mt-0.5 size-6 shrink-0 stroke-[1.75]",
            block.kind === "warning" ? "text-navy" : "text-blue",
          )}
        />
        <p
          className={cn(
            "min-w-0",
            hasName(block.lines[0]) && "[&>span:first-child>strong:first-child]:block",
          )}
        >
          <Lines lines={block.lines} inline={inline} />
        </p>
      </div>
    );
  }
  if (block.kind === "flow") return <Flow steps={block.steps} inline={inline} />;
  if (block.kind === "quote")
    return (
      <blockquote className="border-y border-line py-4 font-medium text-navy md:py-5 md:text-h3 md:leading-normal">
        <p>
          <Lines lines={block.lines} inline={inline} />
        </p>
      </blockquote>
    );
  if (block.kind === "list") return <List isOrdered={block.isOrdered} items={block.items} inline={inline} />;
  return (
    <p className={cn(isLead && "text-[1.0625rem] leading-[1.6] text-navy md:text-[1.25rem]")}>
      <Lines lines={block.lines} inline={inline} />
    </p>
  );
}

/** A box that starts with a whole sentence in bold: that sentence stands above the rest, like a name. */
const hasName = (line: Inline[]) => line.length > 1 && line[0].kind === "bold" && /[.?!]$/.test(line[0].text);

/**
 * Steps stand on a card with a large number each. Points that start with a name in bold are longer, so thin lines keep
 * them apart. Short points only get a drop.
 */
function List({ isOrdered, items, inline }: { isOrdered: boolean; items: Inline[][]; inline: DrawInline }) {
  if (isOrdered)
    return (
      <ol className="divide-y divide-line rounded-raised border border-line bg-white px-[min(1rem,4.5vw)] [counter-reset:step] md:px-5">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex gap-3 py-3 leading-[1.6] [counter-increment:step] before:figures before:w-[1.1em] before:shrink-0 before:text-[1.625rem] before:leading-none before:text-blue before:content-[counter(step)] md:gap-4 md:py-4 md:before:text-[1.875rem]"
          >
            <span className="min-w-0">{inline(item)}</span>
          </li>
        ))}
      </ol>
    );
  const isNamed = items.every(([first, ...rest]) => first.kind === "bold" && rest.length > 0);
  return (
    <ul className={isNamed ? "divide-y divide-line border-y border-line" : "space-y-2"}>
      {items.map((item, index) => (
        <li key={index} className={cn("flex gap-3 leading-[1.6]", isNamed && "py-3 md:py-3.5")}>
          <Droplet aria-hidden className="mt-[0.45em] size-3.5 shrink-0 fill-blue text-blue" />
          <span className="min-w-0">{inline(item)}</span>
        </li>
      ))}
    </ul>
  );
}

function Lines({ lines, inline }: { lines: Inline[][]; inline: DrawInline }) {
  return lines.map((line, index) => (
    <span key={index}>
      {index > 0 && <br />}
      {inline(line)}
    </span>
  ));
}

const FLOW_COLUMNS = [
  "",
  "",
  "@xl:grid-cols-2",
  "@xl:grid-cols-3",
  "@xl:grid-cols-4",
  "@xl:grid-cols-5",
  "@xl:grid-cols-6",
];

/**
 * How the water goes, step by step: boxes of one size in a row with an arrow between them, under each other where the
 * column is narrow. A list in its order, for screen readers; the arrows are only drawn.
 */
function Flow({ steps, inline }: { steps: Inline[][]; inline: DrawInline }) {
  return (
    <div className="@container">
      <ol className={cn("grid gap-7", FLOW_COLUMNS[steps.length])}>
        {steps.map((step, index) => (
          <li
            key={index}
            className="relative flex min-h-12 items-center justify-center rounded-control bg-stage px-3 py-2.5 text-center text-base leading-snug font-semibold text-navy"
          >
            {index > 0 && (
              <>
                <ArrowDown
                  aria-hidden
                  className="absolute -top-6 left-1/2 size-5 -translate-x-1/2 text-blue @xl:hidden"
                />
                <ArrowRight
                  aria-hidden
                  className="absolute top-1/2 -left-6 hidden size-5 -translate-y-1/2 text-blue @xl:block"
                />
              </>
            )}
            <span className="min-w-0">{inline(step)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * A table of three columns or more does not fit on a phone. There each row stands as a small block, with the name of
 * the column above each value, so nothing is hidden at the side. The roles keep it a table for screen readers. A table
 * that is still wider scrolls inside its own frame, also with the keyboard, and never the page.
 */
function Table({ rows, inline }: { rows: Inline[][][]; inline: DrawInline }) {
  const [head, ...body] = rows;
  const isWide = head.length > 2;
  return (
    <div className="@container">
      <div
        role="region"
        aria-label={`Table: ${head
          .map((cell) => cell.map(({ text }) => text).join(""))
          .filter(Boolean)
          .join(", ")}`}
        tabIndex={0}
        className="overflow-x-auto rounded-raised border border-line"
      >
        <table
          role="table"
          className={cn(
            "w-full border-collapse text-left text-base leading-normal wrap-normal",
            isWide && "@max-lg:block @max-lg:wrap-anywhere",
          )}
        >
          <thead role="rowgroup" className={cn("on-navy bg-navy text-white", isWide && "@max-lg:sr-only")}>
            <tr role="row">
              {head.map((cell, index) => (
                <th
                  key={index}
                  role="columnheader"
                  scope="col"
                  className="px-3.5 py-2.5 align-bottom font-semibold md:px-5 md:py-3.5"
                >
                  {inline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            role="rowgroup"
            className={cn(
              "divide-y divide-line border-t border-line",
              isWide && "@max-lg:block @max-lg:border-t-0",
            )}
          >
            {body.map((row, place) => (
              <tr key={place} role="row" className={cn(isWide && "@max-lg:block @max-lg:pb-3")}>
                {row.map((cell, index) => {
                  const Cell = index === 0 ? "th" : "td";
                  return (
                    <Cell
                      key={index}
                      role={index === 0 ? "rowheader" : "cell"}
                      scope={index === 0 ? "row" : undefined}
                      className={cn(
                        "px-3.5 py-3 align-top md:px-5 md:py-3.5",
                        index === 0 && "font-semibold text-navy @lg:min-w-35",
                        isWide && "@max-lg:block",
                        isWide &&
                          (index === 0 ? "@max-lg:bg-stage @max-lg:py-2.5" : "@max-lg:pt-2.5 @max-lg:pb-0"),
                      )}
                    >
                      {isWide && index > 0 && (
                        <span aria-hidden className="block text-sm font-semibold text-slate @lg:hidden">
                          {inline(head[index] ?? [])}
                        </span>
                      )}
                      {inline(cell)}
                    </Cell>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface WordsProps {
  part: Inline;
  isOpen: (href: string) => boolean;
  isPreview: boolean;
}

function Words({ part, isOpen, isPreview }: WordsProps) {
  if (part.kind === "bold") return <strong className="font-semibold text-navy">{part.text}</strong>;
  if (part.kind === "text") return part.text;
  if (part.href.startsWith("/"))
    return isOpen(part.href) ? (
      <Link prefetch={!isPreview} href={part.href} className="text-link">
        {part.text}
      </Link>
    ) : (
      part.text
    );
  return (
    <a href={part.href} {...externalProps} className="text-link">
      {part.text}
    </a>
  );
}
