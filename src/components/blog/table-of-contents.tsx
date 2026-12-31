"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface TableOfContentsProps {
  items: { id: string; text: string }[];
  /** Marks the part that is being read. Not in the folded list of a phone, which is out of view by then. */
  isFollowing?: boolean;
  className?: string;
}

/**
 * Links to the parts of a post. They are normal links, so they work before and without JavaScript; with it the page
 * glides there and the keyboard goes on from that heading.
 */
export function TableOfContents({ items, isFollowing, className }: TableOfContentsProps) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    if (!isFollowing) return;
    const headings = items.flatMap(({ id }) => document.getElementById(id) ?? []);
    /** The last heading that has reached the upper third of the screen. */
    const update = () => {
      const line = window.innerHeight * 0.33;
      const read = headings.filter((heading) => heading.getBoundingClientRect().top <= line);
      setCurrent(read.at(-1)?.id ?? null);
    };
    const observer = new IntersectionObserver(update, { rootMargin: "0px 0px -67% 0px", threshold: [0, 1] });
    for (const heading of headings) observer.observe(heading);
    return () => observer.disconnect();
  }, [items, isFollowing]);

  function goTo(event: React.MouseEvent<HTMLAnchorElement>, id: string) {
    const heading = document.getElementById(id);
    // Opening in a new tab stays possible.
    if (!heading || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.history.pushState(null, "", `#${id}`);
    heading.scrollIntoView({ behavior: isCalm ? "auto" : "smooth" });
    heading.focus({ preventScroll: true });
  }

  return (
    <ol className={className}>
      {items.map(({ id, text }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            onClick={(event) => goTo(event, id)}
            aria-current={current === id ? "location" : undefined}
            className={cn(
              "flex min-h-11 items-center rounded-control px-3 py-1.5 text-base leading-snug text-ink transition-colors duration-150 hover:text-blue lg:min-h-10 lg:text-[0.9375rem]",
              "aria-[current=location]:bg-mist aria-[current=location]:font-semibold aria-[current=location]:text-blue",
            )}
          >
            {text}
          </a>
        </li>
      ))}
    </ol>
  );
}
