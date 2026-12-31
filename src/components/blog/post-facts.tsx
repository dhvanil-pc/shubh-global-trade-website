import { Fragment } from "react";
import { formatPostDate } from "@/lib/blog/dates";
import { readingMinutes } from "@/lib/blog/text";
import { cn } from "@/lib/utils";

interface PostFactsProps {
  category?: string;
  author?: string;
  publishAt: string;
  /** Shown only when the text was changed on a later day. */
  changedAt?: string;
  words: number;
  className?: string;
  categoryClassName?: string;
}

/** Small facts about a post in one line, with a dot between them that never starts a line. */
export function PostFacts(props: PostFactsProps) {
  const { category, author, publishAt, changedAt, words, className, categoryClassName } = props;
  const day = formatPostDate(publishAt);
  const facts = [
    category && <span className={categoryClassName}>{category}</span>,
    author && <span>{author}</span>,
    <time key="date" dateTime={publishAt}>
      {day}
    </time>,
    changedAt && formatPostDate(changedAt) !== day && (
      <span>
        Updated <time dateTime={changedAt}>{formatPostDate(changedAt)}</time>
      </span>
    ),
    <span key="minutes">{readingMinutes(words)} min read</span>,
  ].filter(Boolean);
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2.5 gap-y-0.5 leading-normal", className)}>
      {facts.map((fact, index) => (
        <Fragment key={index}>
          <span className="inline-flex items-center gap-x-2.5">
            {fact}
            {index < facts.length - 1 && <span aria-hidden>•</span>}
          </span>
        </Fragment>
      ))}
    </p>
  );
}
