import { placeIcon } from "@/components/catalog/places";
import { cn } from "@/lib/utils";

interface PlaceTilesProps {
  title: string;
  places: string[];
  /** Beside a long text the tiles stand two by two and higher, so both halves of the row are filled. */
  isTall?: boolean;
  className?: string;
}

/** Places as tiles with an icon. Rows are filled: four are two by two, and what is left over shares a row. */
export function PlaceTiles({ title, places, isTall, className }: PlaceTilesProps) {
  const isPairs = isTall || places.length === 2 || places.length === 4;
  return (
    <div className={cn("min-w-0", className)}>
      <h3 className="mb-3 text-h3">{title}</h3>
      <ul className="flex flex-wrap gap-2 md:gap-2.5">
        {places.map((place) => {
          const Icon = placeIcon(place);
          return (
            <li
              key={place}
              className={cn(
                "flex min-h-14 grow basis-[calc(50%-0.625rem)] items-center gap-3 rounded-control bg-mist px-3.5 py-2 font-semibold text-navy max-sm:flex-col max-sm:items-start max-sm:gap-1.5 max-sm:px-2.5 max-sm:text-sm",
                !isPairs && "sm:basis-[calc(33.3%-0.625rem)]",
                isTall && "lg:min-h-18 lg:px-5",
              )}
            >
              <Icon aria-hidden className="size-6 shrink-0 stroke-[1.5] text-blue" />
              <span className="min-w-0 leading-snug">{place}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
