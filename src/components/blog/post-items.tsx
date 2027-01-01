import Link from "next/link";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { labels } from "@/content/labels";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export interface PostItem {
  id: string;
  name: string;
  shortDescription: string;
  href: string;
  image?: CatalogImage;
}

/** The products and services that belong to a post, as low cards: a small photo beside the name. */
export function PostItems({ items }: { items: PostItem[] }) {
  return (
    <ul
      className={cn(
        "grid gap-3 md:grid-cols-2 md:gap-4.5",
        items.length !== 2 && items.length !== 4 && "lg:grid-cols-3",
        // Two beside each other on a tablet: a last one alone takes the whole row.
        "md:max-lg:[&>li:last-child:nth-child(odd)]:col-span-2",
      )}
    >
      {items.map(({ id, name, shortDescription, href, image }) => (
        <li key={id} className="grid">
          <Link
            prefetch
            href={href}
            className="photo-zoom card-line group grid grid-cols-[min(6.5rem,28vw)_minmax(0,1fr)] overflow-hidden rounded-raised bg-white md:grid-cols-[8rem_minmax(0,1fr)]"
          >
            <CatalogPhoto image={image} decorative stage sizes="128px" className="min-h-28" />
            <span className="flex flex-col justify-center p-3.5 md:p-4">
              <span className="text-h3 leading-[1.25] font-semibold text-navy transition-colors duration-150 group-hover:text-blue">
                {name}
              </span>
              <span className="mt-1 line-clamp-2 text-[0.9375rem] leading-snug text-ink">
                {shortDescription}
              </span>
              <span className="mt-1.5 font-semibold text-blue transition-colors duration-150 group-hover:text-navy max-md:text-[0.9375rem]">
                {labels.actions.details}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
