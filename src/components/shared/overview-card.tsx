import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { ItemActions } from "@/components/shared/item-actions";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export interface OverviewItem {
  id: string;
  name: string;
  slug: string;
  href: string;
  image?: CatalogImage;
  capacity?: string | null;
  text: string;
}

interface OverviewCardsProps {
  items: OverviewItem[];
  /** The service cards, on navy: a soft shadow, a card that rises under the pointer, an arrow in "View details". */
  isRaised?: boolean;
}

/**
 * The cards of "Our products" and "Our services" on the homepage: one size, one shape, one grid.
 * Two in a row on a tablet and three from 1024. What is left over stands in the middle of the last row. Four share
 * one row from 1280, so none is left alone.
 */
export function OverviewCards({ items, isRaised }: OverviewCardsProps) {
  return (
    <ul
      className={cn(
        "grid gap-4 md:auto-rows-fr md:grid-cols-4 md:gap-4.5 xl:gap-7",
        items.length !== 4 && "lg:grid-cols-6",
      )}
    >
      {items.map((item, index) => (
        <OverviewCard
          key={item.id}
          item={item}
          isRaised={isRaised}
          className={placeOf(index, items.length)}
        />
      ))}
    </ul>
  );
}

function placeOf(index: number, count: number) {
  if (count === 4) return "md:col-span-2 xl:col-span-1";
  const isLast = index === count - 1;
  return cn(
    "md:col-span-2",
    count > 2 && count % 2 === 1 && isLast && "md:max-lg:col-start-2",
    count > 3 && count % 3 === 1 && isLast && "lg:col-start-3",
    count > 3 && count % 3 === 2 && index === count - 2 && "lg:col-start-2",
  );
}

/**
 * The sentence follows the name at the same distance on every card, and the buttons stand at the foot. All rows
 * are equally high, so a card with fewer words has its spare room above the buttons and nowhere else.
 * The photo is 5:4: in a lower one the valves on top of the machines, or their feet, are cut off.
 * The place in the list stays still and only the card inside it rises; otherwise the card would slip away from a
 * pointer at its lower edge.
 */
function OverviewCard({
  item,
  isRaised,
  className,
}: {
  item: OverviewItem;
  isRaised?: boolean;
  className?: string;
}) {
  const { name, slug, href, image, capacity, text } = item;
  return (
    <li data-reveal="" className={cn("group grid", className)}>
      <article
        className={cn(
          "relative flex flex-col overflow-hidden rounded-raised bg-white",
          isRaised
            ? "shadow-service duration-250 ease-(--ease-flow) group-hover:shadow-service-up motion-safe:transition-[translate,box-shadow] motion-safe:group-hover:-translate-y-1"
            : "card-line",
        )}
      >
        <CatalogPhoto
          image={image}
          stage
          sizes="(min-width: 1280px) 410px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 92vw"
          className={cn(
            "aspect-[5/4] [&_img.on-stage]:p-[3%]",
            isRaised
              ? "[&_img]:object-[var(--focus,50%)_50%] [&_img]:duration-250 [&_img]:ease-(--ease-flow) motion-safe:[&_img]:transition-[scale] motion-safe:group-hover:[&_img]:scale-103"
              : "photo-zoom [&_img]:object-[var(--focus,50%)_40%]",
          )}
        />
        <div className="flex grow flex-col p-[min(1.25rem,5.2vw)]">
          <div className="text-card leading-[1.25]">
            <h3 className="text-card transition-colors duration-150 group-hover:text-blue">{name}</h3>
            {capacity && (
              <p className="figures text-blue">
                <span className="text-xl leading-none max-md:text-lg">{capacity}</span>
              </p>
            )}
          </div>
          <p className="mt-2 mb-4 text-ink max-md:leading-normal md:mb-5">{text}</p>
          <ItemActions
            slug={slug}
            name={name}
            href={href}
            coversCard
            hasArrow={isRaised}
            className="mt-auto"
          />
        </div>
      </article>
    </li>
  );
}
