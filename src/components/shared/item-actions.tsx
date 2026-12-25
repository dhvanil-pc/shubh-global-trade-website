import Link from "next/link";
import { EnquireButton } from "@/components/shared/contact-buttons";
import { Button } from "@/components/ui/button";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";

interface ItemActionsProps {
  /** Web address of the product or service, used to fill in the enquiry form. */
  slug: string;
  name: string;
  /** The page with the full details. */
  href: string;
  /** Makes the whole card open the details. The card needs the "relative" class. */
  coversCard?: boolean;
  className?: string;
}

/**
 * The two buttons of every product and service: solid to enquire, outlined to read more.
 * Side by side at equal width when they fit, otherwise stacked with the enquiry on top.
 */
export function ItemActions({ slug, name, href, coversCard, className }: ItemActionsProps) {
  const buttonClasses = "grow basis-[7.75rem] px-3.5 max-md:basis-[7.25rem] max-md:px-2";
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
            {homeContent.actions.details}
            <span className="sr-only"> of {name}</span>
          </span>
        </Link>
      </Button>
    </div>
  );
}
