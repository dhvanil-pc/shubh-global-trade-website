import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { ItemActions } from "@/components/shared/item-actions";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

interface OverviewCardProps {
  name: string;
  slug: string;
  href: string;
  image?: CatalogImage;
  capacity?: string | null;
  text: string;
  /** Fills half a row or more, so the picture is low and wide there. From 768 or from 1280. */
  wideFrom?: { md?: boolean; xl?: boolean };
  /** The ground of the card, which differs from the ground of its section. */
  className: string;
}

/**
 * A product or a service on the homepage: picture, name, size, use, then what to do.
 * On phones the text keeps room for three lines, so every card is equally high.
 */
export function OverviewCard({
  name,
  slug,
  href,
  image,
  capacity,
  text,
  wideFrom,
  className,
}: OverviewCardProps) {
  return (
    <li
      data-reveal=""
      className={cn("group card-line flex flex-col overflow-hidden rounded-card", className)}
    >
      <CatalogPhoto
        image={image}
        stage
        sizes={`(min-width: 1280px) ${wideFrom?.xl ? "640px" : "400px"}, (min-width: 768px) ${wideFrom?.md ? "92vw" : "46vw"}, 100vw`}
        className={cn(
          "photo-zoom aspect-[3/2] [&_img]:object-[var(--focus,50%)_62%] [&_img.on-stage]:p-[3%]",
          wideFrom?.md ? "md:max-xl:aspect-[16/9]" : "md:max-xl:aspect-square",
          wideFrom?.xl ? "xl:aspect-[16/9]" : "xl:aspect-square",
        )}
      />
      <div className="flex grow flex-col p-[min(1rem,4.5vw)] md:max-lg:p-4 lg:p-6">
        <h3 className="text-card transition-colors duration-150 group-hover:text-blue">{name}</h3>
        {capacity && <p className="figures mt-1.5 text-xl text-blue max-md:mt-0.5">{capacity}</p>}
        <p className="mt-2.5 mb-6 text-ink max-md:mt-2 max-md:mb-4 max-md:min-h-[3lh] max-md:leading-normal">
          {text}
        </p>
        <ItemActions slug={slug} name={name} href={href} coversCard className="mt-auto" />
      </div>
    </li>
  );
}
