import Link from "next/link";
import { BLOCK, HEADING } from "@/components/catalog/detail-layout";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { productPath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/**
 * Up to three products as photo cards, under a product or a service. A card has the same size whether there is
 * one or three (the owner asked for this). On a phone each is a low row, which keeps the page short.
 */
export function RelatedProducts({ products }: { products: Product[] }) {
  return (
    /* It follows "Why choose" on the same white ground, so the space above is given only once. */
    <nav aria-labelledby="related-heading" className={cn(BLOCK, "pt-0! md:pt-2! xl:pt-0!")}>
      <h2 id="related-heading" className={HEADING}>
        {pageContent.product.related}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 md:gap-4.5 xl:gap-7">
        {products.map((item) => (
          <li key={item.id}>
            <Link
              prefetch
              href={productPath(item.slug)}
              className="photo-zoom card-line group grid h-full grid-cols-[min(5.5rem,27.5vw)_minmax(0,1fr)] items-center gap-3 overflow-hidden rounded-raised bg-mist pr-3 sm:flex sm:flex-col sm:items-stretch sm:gap-0 sm:pr-0"
            >
              <CatalogPhoto
                image={item.images[0]}
                decorative
                stage
                sizes="(min-width: 1280px) 410px, (min-width: 768px) 31vw, (min-width: 640px) 47vw, 88px"
                className="aspect-square h-full w-full max-sm:min-h-20 sm:aspect-[5/4] sm:h-auto"
              />
              <span className="block py-2.5 sm:px-5 sm:pt-4 sm:pb-2.5">
                <span className="block text-card leading-snug font-semibold text-navy transition-colors duration-150 group-hover:text-blue">
                  {item.name}
                </span>
                {item.capacityLabel && (
                  <span className="figures block text-lg text-blue">{item.capacityLabel}</span>
                )}
                <span className="text-link inline-flex min-h-11 items-center max-sm:hidden">
                  View details
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
