import Link from "next/link";
import { Button } from "@/components/ui/button";
import { quotePath } from "@/config/routes";
import { labels } from "@/content/labels";

/** Two buttons in one row on phones. They share the width, and drop under each other when the text is very large. */
export const phoneRow = "max-sm:flex-row max-sm:flex-wrap max-sm:gap-2.5";
export const phoneRowButton = "max-sm:grow max-sm:px-2.5";
/** In a header or the closing band the two buttons are as wide as their words, so they do not fill the screen. */
export const phoneRowCompact = "max-sm:px-[min(1.125rem,4.5vw)]";
/**
 * In the hero the two buttons are equally wide and fill the row (the owner's brief of 31 December 2026): each is half
 * of it less half of the 12px gap (`max-sm:gap-3` on the row), with or without a border. Their words never break: when
 * they do not fit side by side, as with very large text, the second goes under the first and both fill the width.
 */
export const phoneRowEqual =
  "max-sm:grow max-sm:basis-[calc(50%-0.375rem)] max-sm:px-2.5 max-sm:whitespace-nowrap max-[359px]:px-1.5";

type ButtonProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "className">;

/** The general button. It opens the quote form with nothing chosen. */
export function QuoteButton(props: ButtonProps) {
  return (
    <Button asChild {...props}>
      <Link prefetch href={quotePath()}>
        {labels.actions.quote}
      </Link>
    </Button>
  );
}

interface EnquireButtonProps extends ButtonProps {
  /** Web address of the product or service. The form opens with it chosen. */
  item?: string;
  /** Read out after the label, so each button on a page makes sense on its own. */
  name?: string;
  capacity?: number;
  label?: string;
}

/** The button for the product, service or size in front of the visitor. */
export function EnquireButton({
  item,
  name,
  capacity,
  label = labels.actions.enquire,
  ...props
}: EnquireButtonProps) {
  return (
    <Button asChild {...props}>
      <Link prefetch href={quotePath({ item, capacity })}>
        <span>
          {label}
          {name && <span className="sr-only"> about {name}</span>}
        </span>
      </Link>
    </Button>
  );
}
