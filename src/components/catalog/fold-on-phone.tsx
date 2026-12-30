"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { useIsReady } from "@/components/shared/use-is-ready";
import { cn } from "@/lib/utils";

interface FoldOnPhoneProps {
  id: string;
  title: string;
  children: React.ReactNode;
}

/** A heading that folds its part away on phones, to keep the page short. Wider screens always show it. */
export function FoldOnPhone({ id, title, children }: FoldOnPhoneProps) {
  const [isOpen, setIsOpen] = useState(false);
  /* Without JavaScript nothing can be pressed, so nothing is folded. */
  const isReady = useIsReady();
  const contentId = useId();
  return (
    <section
      data-reveal=""
      aria-labelledby={id}
      className="min-w-0 max-md:rounded-card max-md:border max-md:border-line max-md:bg-white max-md:px-3 max-md:in-[.on-navy]:border-sky/30 max-md:in-[.on-navy]:bg-transparent"
    >
      <h2 id={id} className="text-h2 max-md:text-h3 md:mb-4">
        {isReady ? (
          <>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={contentId}
              onClick={() => setIsOpen(!isOpen)}
              className="flex min-h-14 w-full items-center justify-between gap-4 text-left md:hidden"
            >
              {title}
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-6 shrink-0 text-blue in-[.on-navy]:text-sky transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            <span className="max-md:hidden">{title}</span>
          </>
        ) : (
          title
        )}
      </h2>
      <div
        id={contentId}
        data-unfolded={isOpen ? "" : undefined}
        className={cn(isReady && "motion-safe:max-md:unfold", isReady && !isOpen && "max-md:hidden")}
      >
        <div className="max-md:pb-4">{children}</div>
      </div>
    </section>
  );
}
