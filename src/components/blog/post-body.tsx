import Link from "next/link";
import { Fragment } from "react";
import { externalProps } from "@/components/shared/social-links";
import { middleOf, readPost, type Block, type Inline } from "@/lib/blog/text";

interface PostBodyProps {
  body: string;
  /** False for a page that is hidden now. Its link stays as plain words. */
  isOpen?: (href: string) => boolean;
  /** In the panel, where the pages behind the links are not loaded ahead. */
  isPreview?: boolean;
  /** Stands in the middle of the text. */
  middle?: React.ReactNode;
}

/** The text of a post. The live preview in the panel draws it with the same part. */
export function PostBody({ body, isOpen = () => true, isPreview = false, middle }: PostBodyProps) {
  const inline = (content: Inline[]) =>
    content.map((part, index) => <Words key={index} part={part} isOpen={isOpen} isPreview={isPreview} />);
  const blocks = readPost(body);
  const at = middle ? middleOf(blocks) : -1;
  return (
    <div className="space-y-4 text-lede leading-[1.65] text-pretty wrap-anywhere text-ink md:leading-[1.7]">
      {blocks.map((block, index) => (
        <Fragment key={index}>
          {index === at && middle}
          <Part block={block} inline={inline} />
        </Fragment>
      ))}
      {at === blocks.length && middle}
    </div>
  );
}

function Part({ block, inline }: { block: Block; inline: (content: Inline[]) => React.ReactNode }) {
  if (block.kind === "heading")
    return block.level === 2 ? (
      <h2 className="pt-3 text-title leading-[1.25] md:pt-5">{inline(block.content)}</h2>
    ) : (
      <h3 className="pt-1.5 text-h3 md:pt-2">{inline(block.content)}</h3>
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
      {block.lines.map((line, index) => (
        <span key={index}>
          {index > 0 && <br />}
          {inline(line)}
        </span>
      ))}
    </p>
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
