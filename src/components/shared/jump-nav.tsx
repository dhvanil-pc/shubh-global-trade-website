"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface JumpNavProps {
  /** Read out by screen readers, such as "Jump to a product". */
  label: string;
  /** The parts of the page, in their order. `id` is the id of the element. */
  items: { id: string; name: string }[];
}

/** The part that crosses this band of the screen, just under the bar, is the one being viewed. */
const VIEWING = "-25% 0px -65% 0px";

/**
 * Buttons that lead to the parts of a page, in one line under the header. The line stays while the parts are on
 * the screen, marks the one being viewed, and moves sideways where not all of them fit. Without JavaScript the
 * buttons are plain links. Put it in one element with the parts, so it leaves together with them.
 */
export function JumpNav({ label, items }: JumpNavProps) {
  const [current, setCurrent] = useState("");
  const listRef = useRef<HTMLUListElement>(null);
  const ids = items.map((item) => item.id).join(" ");

  useEffect(() => {
    const parts = ids.split(" ").flatMap((id) => document.getElementById(id) ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        const viewed = entries.findLast((entry) => entry.isIntersecting);
        if (viewed) setCurrent(viewed.target.id);
        // Back above the first part, also in one jump from the end: none of them is being viewed.
        else if (parts[0].getBoundingClientRect().top > window.innerHeight * 0.35) setCurrent("");
      },
      { rootMargin: VIEWING },
    );
    parts.forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, [ids]);

  /* Only the line moves, never the page. */
  useEffect(() => {
    const list = listRef.current;
    const button = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !button) return;
    list.scrollTo({ left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2 });
  }, [current]);

  return (
    <nav
      aria-label={label}
      data-jump-nav=""
      className="sticky top-16 z-30 border-b border-line bg-white md:top-20 [@media(height<30rem)]:static"
    >
      <ul
        ref={listRef}
        className="page-width relative flex gap-2 overflow-x-auto overscroll-x-contain py-2 [scrollbar-width:none] motion-safe:scroll-smooth md:py-2.5"
      >
        {items.map(({ id, name }) => (
          <li key={id} className="shrink-0">
            <Link
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
              className="inline-flex min-h-11 items-center rounded-control bg-mist px-3.5 text-[0.9375rem] font-semibold whitespace-nowrap text-navy transition-colors duration-150 hover:text-blue aria-[current]:bg-navy aria-[current]:text-white"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
