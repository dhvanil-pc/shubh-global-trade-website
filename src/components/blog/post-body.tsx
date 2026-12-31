import Image from "next/image";
import Link from "next/link";
import { Info } from "lucide-react";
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
  return (
    <div className="space-y-4 text-post text-pretty wrap-anywhere text-ink md:space-y-5">
      {blocks.map((block, index) => (
        <Part key={index} block={block} inline={inline} isPreview={isPreview} />
      ))}
    </div>
  );
}

function Part({ block, inline, isPreview }: { block: Block; inline: DrawInline; isPreview: boolean }) {
  if (block.kind === "heading")
    return block.level === 2 ? (
      <h2 id={block.id} tabIndex={-1} className="pt-3 text-post-h2 leading-[1.25] first:pt-0 md:pt-5">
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
  if (block.kind === "note")
    return (
      <div className="flex gap-3 rounded-raised bg-stage p-[min(1rem,4.5vw)] md:gap-3.5 md:p-5">
        <Info aria-hidden className="mt-0.5 size-6 shrink-0 stroke-[1.75] text-blue" />
        <p className="min-w-0">
          <Lines lines={block.lines} inline={inline} />
        </p>
      </div>
    );
  if (block.kind === "quote")
    return (
      <blockquote className="border-y border-line py-4 font-medium text-navy md:py-5 md:text-h3 md:leading-normal">
        <p>
          <Lines lines={block.lines} inline={inline} />
        </p>
      </blockquote>
    );
  if (block.kind === "list") {
    const List = block.isOrdered ? "ol" : "ul";
    return (
      <List
        className={
          block.isOrdered
            ? "list-decimal space-y-2 pl-[1.4em] marker:font-semibold marker:text-blue"
            : "list-disc space-y-2 pl-[1.2em] marker:text-blue"
        }
      >
        {block.items.map((item, index) => (
          <li key={index} className="pl-1">
            {inline(item)}
          </li>
        ))}
      </List>
    );
  }
  return (
    <p>
      <Lines lines={block.lines} inline={inline} />
    </p>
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

/** A table that is wider than a phone scrolls inside its own frame, also with the keyboard, and never the page. */
function Table({ rows, inline }: { rows: Inline[][][]; inline: DrawInline }) {
  const [head, ...body] = rows;
  return (
    <div
      role="region"
      aria-label={`Table: ${head.map((cell) => cell.map(({ text }) => text).join("")).join(", ")}`}
      tabIndex={0}
      className="overflow-x-auto rounded-raised border border-line"
    >
      <table
        className={cn(
          "w-full border-collapse text-left text-base leading-normal wrap-normal",
          head.length > 2 && "min-w-[min(34rem,150vw)]",
        )}
      >
        <thead className="bg-stage text-navy">
          <tr>
            {head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                className="px-3.5 py-2.5 align-bottom font-semibold md:px-4.5 md:py-3"
              >
                {inline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-t border-line">
          {body.map((row, place) => (
            <tr key={place}>
              {row.map((cell, index) => {
                const Cell = index === 0 ? "th" : "td";
                return (
                  <Cell
                    key={index}
                    scope={index === 0 ? "row" : undefined}
                    className={cn(
                      "px-3.5 py-2.5 align-top md:px-4.5 md:py-3",
                      index === 0 && "font-semibold text-navy",
                    )}
                  >
                    {inline(cell)}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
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
