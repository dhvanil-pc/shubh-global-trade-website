import Link from "next/link";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { ItemActions } from "@/components/shared/item-actions";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

/** The ruled list under the sentence: figures of a product, jobs of a service. */
export const SHEET_LIST = "mt-4 border-t-2 md:mt-6 border-navy";
/** The space between the entries of a page, and above the first one, which follows the jump buttons. */
export const SHEETS = "space-y-10 md:space-y-16 xl:space-y-20";
export const SHEETS_START = "pt-6! md:pt-10! xl:pt-14!";

interface ItemSheetProps {
  id: string;
  name: string;
  slug: string;
  href: string;
  image?: CatalogImage;
  capacity?: string | null;
  text: string;
  nameAs?: "h2" | "h3";
  nameId?: string;
  /** Puts the picture on the right on wide screens. */
  isFlipped?: boolean;
  /** The first picture of the page is on the first screen, so it is loaded before everything else. */
  isFirst?: boolean;
  children: React.ReactNode;
}

/** One entry of the Products or the Services page: large picture, name, use, a ruled list, two buttons. */
export function ItemSheet(props: ItemSheetProps) {
  const { id, name, slug, href, image, capacity, text, nameId, isFlipped, isFirst, children } = props;
  const Name = props.nameAs ?? "h3";
  return (
    <article
      id={id}
      data-reveal=""
      className={cn(
        "grid scroll-mt-2 gap-4 md:scroll-mt-4 md:gap-6 lg:gap-14 xl:gap-20",
        isFlipped ? "lg:grid-cols-[1fr_1.15fr]" : "lg:grid-cols-[1.15fr_1fr]",
      )}
    >
      <Link
        prefetch
        href={href}
        tabIndex={-1}
        aria-hidden
        className={cn("photo-zoom block", isFlipped && "lg:order-last")}
      >
        <CatalogPhoto
          image={image}
          stage
          priority={isFirst}
          sizes="(min-width: 1280px) 680px, (min-width: 1024px) 52vw, 92vw"
          className="aspect-[3/2] rounded-card md:aspect-[4/3]"
        />
      </Link>
      <div className="flex flex-col justify-center">
        <Name id={nameId} className="text-title">
          {/* The name is easy to press on a phone without moving anything around it. */}
          <Link
            prefetch
            href={href}
            className="hover:text-blue max-md:-my-2.5 max-md:inline-block max-md:py-2.5"
          >
            {name}
          </Link>
        </Name>
        {capacity && <p className="figures mt-2 text-h3 max-md:mt-1 text-blue">{capacity}</p>}
        <p className="mt-4 max-w-[52ch] text-ink max-md:mt-2.5">{text}</p>
        {children}
        <ItemActions slug={slug} name={name} href={href} className="mt-5 max-w-md md:mt-7" />
      </div>
    </article>
  );
}
