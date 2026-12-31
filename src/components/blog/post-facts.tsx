import { CalendarDays, Clock, PenLine, RefreshCw } from "lucide-react";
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
  /** At the top of an article: a small icon before each fact, and no dots. */
  hasIcons?: boolean;
  className?: string;
  categoryClassName?: string;
}

const ICON = "size-4.5 shrink-0 stroke-[1.75]";

/** Small facts about a post in one line, with a dot between them that never starts a line, or with icons. */
export function PostFacts(props: PostFactsProps) {
  const { category, author, publishAt, changedAt, words, hasIcons, className, categoryClassName } = props;
  const day = formatPostDate(publishAt);
  const facts = [
    { Icon: null, fact: category && <span className={categoryClassName}>{category}</span> },
    { Icon: PenLine, fact: author && <span>{author}</span> },
    { Icon: CalendarDays, fact: <time dateTime={publishAt}>{day}</time> },
    {
      Icon: RefreshCw,
      fact: changedAt && formatPostDate(changedAt) !== day && (
        <span>
          Updated <time dateTime={changedAt}>{formatPostDate(changedAt)}</time>
        </span>
      ),
    },
    { Icon: Clock, fact: <span>{readingMinutes(words)} min read</span> },
  ].filter(({ fact }) => fact);
  return (
    <p
      className={cn(
        "flex flex-wrap items-center leading-normal",
        hasIcons ? "gap-x-4 gap-y-2 md:gap-x-5" : "gap-x-2.5 gap-y-0.5",
        className,
      )}
    >
      {facts.map(({ Icon, fact }, index) => (
        <span key={index} className={cn("inline-flex items-center", hasIcons ? "gap-x-1.5" : "gap-x-2.5")}>
          {hasIcons && Icon && <Icon aria-hidden className={ICON} />}
          {fact}
          {!hasIcons && index < facts.length - 1 && <span aria-hidden>•</span>}
        </span>
      ))}
    </p>
  );
}
