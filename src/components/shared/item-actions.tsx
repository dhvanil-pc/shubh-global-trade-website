import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EnquireButton } from "@/components/shared/contact-buttons";
import { Button } from "@/components/ui/button";
import { labels } from "@/content/labels";
import { cn } from "@/lib/utils";

interface ItemActionsProps {
  /** Web address of the product or service, used to fill in the enquiry form. */
  slug: string;
  name: string;
  /** The page with the full details. */
  href: string;
  /** Makes the whole card open the details. The card needs the "relative" class. */
  coversCard?: boolean;
  /** A small arrow after "View details". Left out on the narrowest phones, where the buttons would not fit. */
  hasArrow?: boolean;
  className?: string;
}

/**
 * The two buttons of every product and service: solid to enquire, outlined to read more.
 * Side by side at equal width when they fit, otherwise stacked with the enquiry on top.
 */
export function ItemActions(props: ItemActionsProps) {
  const { slug, name, href, coversCard, hasArrow, className } = props;
  const buttonClasses = cn(
    "grow basis-[7.75rem] px-3.5 max-md:basis-[7.25rem] max-md:px-2",
    hasArrow && "gap-1.5 lg:max-xl:gap-1 lg:max-xl:px-2 [&_svg]:size-4 lg:max-xl:[&_svg]:size-3.5",
  );
  return (
    <div className={cn("flex flex-wrap gap-2.5", className)}>
      <EnquireButton item={slug} name={name} className={cn(buttonClasses, "z-10")} />
      <Button asChild variant="outline" className={buttonClasses}>
        {/* No press effect here: a shrinking button would also shrink the area that covers the card. */}
        <Link
          prefetch
          href={href}
          className={cn(coversCard && "after:absolute after:inset-0 motion-safe:active:scale-none")}
        >
          <span>
            {labels.actions.details}
            <span className="sr-only"> of {name}</span>
          </span>
          {hasArrow && <ArrowRight aria-hidden className="max-[22.5rem]:hidden" />}
        </Link>
      </Button>
    </div>
  );
}
