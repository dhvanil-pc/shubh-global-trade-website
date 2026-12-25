import Link from "next/link";
import { Button } from "@/components/ui/button";
import { quotePath } from "@/config/routes";
import { homeContent } from "@/content/home";

/** Two buttons in one row on phones. They share the width, and drop under each other when the text is very large. */
export const phoneRow = "max-sm:flex-row max-sm:flex-wrap max-sm:gap-2.5";
export const phoneRowButton = "max-sm:grow max-sm:px-2.5";

type ButtonProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "className">;

/** The general button. It opens the quote form with nothing chosen. */
export function QuoteButton(props: ButtonProps) {
  return (
    <Button asChild {...props}>
      <Link prefetch href={quotePath()}>
        {homeContent.actions.quote}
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
  label = homeContent.actions.enquire,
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
