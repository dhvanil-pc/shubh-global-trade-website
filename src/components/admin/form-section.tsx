"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Panel } from "@/components/admin/panel";

interface FormSectionProps {
  title: string;
  hint?: string;
  children: React.ReactNode;
}

interface Props extends FormSectionProps {
  /** A long form: the section opens and closes. */
  isCollapsible?: boolean;
  /** For a collapsible section that should start open. */
  startsOpen?: boolean;
}

/** One topic of the form, on its own white panel. */
export function FormSection({ title, hint, isCollapsible, startsOpen = false, children }: Props) {
  const [isOpen, setIsOpen] = useState(startsOpen);
  const content = useRef<HTMLDivElement>(null);
  const body = (
    <div ref={content} className="space-y-6">
      {children}
    </div>
  );

  /* A section with a mistake opens, so the message is never hidden. It runs after every draw and stops once open. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isOpen && content.current?.querySelector('[aria-invalid="true"]')) setIsOpen(true);
  });

  if (!isCollapsible)
    return (
      <Panel title={title} hint={hint}>
        {body}
      </Panel>
    );
  return (
    <FoldedSection title={title} hint={hint} isOpen={isOpen} onOpenChange={setIsOpen}>
      {body}
    </FoldedSection>
  );
}

interface FoldedSectionProps extends FormSectionProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** The same panel, folded away until someone needs it. */
export function FoldedSection({ title, hint, isOpen, onOpenChange, children }: FoldedSectionProps) {
  return (
    <details
      open={isOpen}
      onToggle={(event) => onOpenChange(event.currentTarget.open)}
      className="disclosure group/section rounded-card bg-white"
    >
      <summary className="flex min-h-14 list-none items-center justify-between gap-5 rounded-card p-5 md:p-7 [&::-webkit-details-marker]:hidden">
        <div>
          <h2 className="text-h3">{title}</h2>
          {hint && <p className="mt-1 max-w-[60ch] text-slate">{hint}</p>}
        </div>
        <ChevronDown
          aria-hidden
          className="size-6 shrink-0 text-blue transition-transform duration-200 group-open/section:rotate-180"
        />
      </summary>
      <div className="space-y-6 px-5 pb-5 md:px-7 md:pb-7">{children}</div>
    </details>
  );
}
