import { useId } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  /** One sentence in simple words: what this part is for. */
  hint?: string;
  /** Buttons that belong to the whole panel. Beside the title, or below it on phones. */
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

/** The white panel used on every admin page: a title, an optional sentence, then the content. */
export function Panel({ title, hint, action, className, children }: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("rounded-card bg-white p-5 md:p-7", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 sm:flex-1">
          <h2 id={id} className="text-h3">
            {title}
          </h2>
          {hint && <p className="mt-1 max-w-[60ch] text-slate">{hint}</p>}
        </div>
        {action}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}
