import { Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisclosureProps extends React.ComponentProps<"details"> {
  /** Shown on the row that opens and closes. */
  title: string;
  /** Drawn before the title. */
  icon?: React.ReactNode;
  titleClassName?: string;
  /** "h2" where nothing stands between the page title and these rows. */
  titleAs?: "h2" | "h3";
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
  icon,
  titleClassName,
  titleAs: Title = "h3",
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
          "flex min-h-13 md:min-h-14 list-none items-center justify-between gap-5 py-3.5 [&::-webkit-details-marker]:hidden",
          summaryClassName,
        )}
      >
        <span className="flex min-w-0 items-center gap-3 md:gap-4">
          {icon}
          <Title className={cn("min-w-0 text-h3", titleClassName)}>{title}</Title>
        </span>
        {/* Plus when closed, minus when open: the upright stroke turns flat. */}
        <span aria-hidden className={cn("relative size-6 shrink-0 text-blue", iconClassName)}>
          <Minus className="absolute inset-0 size-6 stroke-[1.75]" />
          <Minus className="absolute inset-0 size-6 rotate-90 stroke-[1.75] duration-200 motion-safe:transition-transform group-open/row:rotate-0" />
        </span>
      </summary>
      {children}
    </details>
  );
}
