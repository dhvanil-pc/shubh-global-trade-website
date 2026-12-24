import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisclosureProps extends React.ComponentProps<"details"> {
  /** Shown on the row that opens and closes. */
  title: string;
  titleClassName?: string;
  summaryClassName?: string;
  iconClassName?: string;
  onSummaryClick?: React.MouseEventHandler<HTMLElement>;
}

/**
 * One row of an accordion. A plain <details>, so it works by keyboard and without JavaScript, and the
 * text inside is always part of the page. Rows stay open until they are closed, so the page never jumps.
 */
export function Disclosure({
  title,
  titleClassName,
  summaryClassName,
  iconClassName,
  onSummaryClick,
  className,
  children,
  ...props
}: DisclosureProps) {
  return (
    <details className={cn("disclosure group/row", className)} {...props}>
      <summary
        onClick={onSummaryClick}
        className={cn(
          "flex min-h-14 list-none items-center justify-between gap-5 py-3.5 [&::-webkit-details-marker]:hidden",
          summaryClassName,
        )}
      >
        <h3 className={cn("text-h3", titleClassName)}>{title}</h3>
        <Plus
          aria-hidden
          className={cn(
            "size-6 shrink-0 stroke-[1.75] text-blue transition-transform duration-200 group-open/row:rotate-45",
            iconClassName,
          )}
        />
      </summary>
      {children}
    </details>
  );
}
