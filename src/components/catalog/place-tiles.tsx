import { placeIcon } from "@/components/catalog/places";
import { cn } from "@/lib/utils";

interface PlaceTilesProps {
  title: string;
  places: string[];
  className?: string;
}

/** Places as tiles with an icon. */
export function PlaceTiles({ title, places, className }: PlaceTilesProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <h3 className="mb-3 text-h3">{title}</h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(min(12rem,100%),1fr))]">
        {places.map((place) => {
          const Icon = placeIcon(place);
          return (
            <li
              key={place}
              className="flex min-h-14 items-center gap-3 rounded-control bg-mist px-3.5 py-2 font-semibold text-navy max-sm:flex-col max-sm:items-start max-sm:gap-1.5 max-sm:px-2.5 max-sm:text-sm"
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
