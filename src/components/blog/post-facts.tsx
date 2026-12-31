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

/** Small facts about a post in one line, with a dot between them that never starts or ends a line, or with icons. */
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
  if (hasIcons)
    return (
      <p className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 leading-normal md:gap-x-5", className)}>
        {facts.map(({ Icon, fact }, index) => (
          <span key={index} className="inline-flex items-center gap-x-1.5">
            {Icon && <Icon aria-hidden className={ICON} />}
            {fact}
          </span>
        ))}
      </p>
    );
  // Each fact has its dot before it, and the one at the start of a line lies outside the frame.
  return (
    <p className={cn("overflow-hidden leading-normal", className)}>
      <span className="-ml-5.5 flex flex-wrap items-center gap-y-0.5">
        {facts.map(({ fact }, index) => (
          <span key={index} className="inline-flex items-center">
            <span aria-hidden className="w-5.5 shrink-0 text-center">
              •
            </span>
            {fact}
          </span>
        ))}
      </span>
    </p>
  );
}
