import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  /** A quiet icon before the title. */
  icon?: LucideIcon;
  /** One sentence in simple words: what this part is for. */
  hint?: string;
  /** Buttons that belong to the whole panel. Beside the title, or below it on phones. */
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

/** The white panel used on every admin page: a title, an optional sentence, then the content. */
export function Panel({ title, icon: Icon, hint, action, className, children }: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("admin-card p-4 sm:p-5 md:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 sm:flex-1">
          <h2 id={id} className={cn("text-panel", Icon && "flex items-center gap-2.5")}>
            {Icon && <Icon aria-hidden className="size-5 shrink-0 stroke-[1.75] text-blue" />}
            {title}
          </h2>
          {hint && <p className="mt-1 max-w-[60ch] text-slate">{hint}</p>}
        </div>
        {action}
      </div>
      {children && <div className="mt-3 sm:mt-4">{children}</div>}
    </section>
  );
}
