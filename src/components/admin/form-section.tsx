"use client";

import { ChevronDown, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface FormSectionProps {
  title: string;
  icon: LucideIcon;
  /** One short sentence, only where the title is not enough. It shows while the section is open. */
  hint?: string;
  /** What is inside, shown while the section is closed: "3 photos". */
  summary?: string;
  /** A small mark behind the title, such as who can see these details. */
  tag?: React.ReactNode;
  /** A short form shows everything; in a long one each section opens and closes. */
  isCollapsible?: boolean;
  startsOpen?: boolean;
  children: React.ReactNode;
}

/** One topic of a form on its own white card. */
export function FormSection(props: FormSectionProps) {
  const { title, icon: Icon, hint, summary, tag, isCollapsible, startsOpen = false, children } = props;
  const [isOpen, setIsOpen] = useState(startsOpen);
  const content = useRef<HTMLDivElement>(null);
  const id = useId();

  /* A section with a mistake opens, so the message is never hidden. It runs after every draw and stops once open. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isCollapsible && !isOpen && content.current?.querySelector('[aria-invalid="true"]')) setIsOpen(true);
  });

  const mark = (
    <span
      aria-hidden
      className="grid size-9 shrink-0 place-items-center rounded-control bg-blue-soft text-blue max-[359px]:hidden"
    >
      <Icon className="size-5 stroke-[1.75]" />
    </span>
  );
  const name = (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
      <h2 id={id} className="text-panel">
        {title}
      </h2>
      {tag}
    </span>
  );
  const body = (
    <div ref={content} className="space-y-5 px-4 pb-4 md:px-5 md:pb-5">
      {hint && <p className="max-w-[70ch] text-slate">{hint}</p>}
      {children}
    </div>
  );

  if (!isCollapsible) {
    return (
      <section aria-labelledby={id} className="admin-card">
        <div className="flex items-center gap-3 p-4 pb-3 md:px-5">
          {mark}
          {name}
        </div>
        {body}
      </section>
    );
  }
  return (
    <details
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="disclosure group/section admin-card"
    >
      <summary className="flex min-h-14 list-none items-center gap-3 rounded-card px-4 py-2.5 transition-colors duration-150 group-open/section:pb-3 not-group-open/section:hover:bg-canvas md:px-5 [&::-webkit-details-marker]:hidden">
        {mark}
        <span className="flex min-w-0 grow flex-wrap items-center gap-x-4">
          {name}
          {summary && (
            <span
              className={cn(
                "min-w-0 truncate text-slate transition-opacity duration-150 group-open/section:hidden max-md:basis-full max-md:text-[0.9375rem] md:ml-auto md:max-w-[55%]",
              )}
            >
              {summary}
            </span>
          )}
        </span>
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 text-blue transition-transform duration-200 group-open/section:rotate-180"
        />
      </summary>
      {body}
    </details>
  );
}

/** Short fields that belong together stand beside each other where there is room. */
export function FieldRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid items-start gap-x-4 gap-y-5 sm:grid-cols-2", className)}>{children}</div>;
}

/** "3 photos", "1 photo", or what to say when there are none. */
export const countOf = (amount: number, noun: string, none = "Empty") =>
  amount === 0 ? none : `${amount} ${noun}${amount === 1 ? "" : "s"}`;
