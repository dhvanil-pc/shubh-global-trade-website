import Link from "next/link";
import { BLOCK, HEADING } from "@/components/catalog/detail-layout";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { productPath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/**
 * Up to three products as photo cards, under a product or a service. One or two of them fill the row as well:
 * the photo stands beside the words, and the sentence of the product is there too. On a tablet the photo of a pair
 * stands above the words, because beside them it would be a narrow strip.
 */
export function RelatedProducts({ products }: { products: Product[] }) {
  const isFew = products.length < 3;
  const isPair = products.length === 2;
  return (
    /* It follows "Why choose" on the same white ground, so the space above is given only once. */
    <nav aria-labelledby="related-heading" className={cn(BLOCK, "pt-0! md:pt-2! xl:pt-0!")}>
      <h2 id="related-heading" className={HEADING}>
        {pageContent.product.related}
      </h2>
      <ul
        className={cn("grid gap-3 sm:gap-4 md:gap-6", isFew ? isPair && "md:grid-cols-2" : "sm:grid-cols-3")}
      >
        {products.map((item) => (
          <li key={item.id}>
            <Link
              prefetch
              href={productPath(item.slug)}
              className={cn(
                "photo-zoom card-line group grid h-full grid-cols-[min(5.5rem,27.5vw)_minmax(0,1fr)] items-center gap-3 overflow-hidden rounded-card bg-mist pr-3",
                isFew
                  ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6 sm:pr-6"
                  : "sm:flex sm:flex-col sm:items-stretch sm:gap-0 sm:pr-0",
                isPair &&
                  "md:max-lg:flex md:max-lg:flex-col md:max-lg:items-stretch md:max-lg:gap-0 md:max-lg:pr-0",
                products.length === 1 && "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-10",
              )}
            >
              <CatalogPhoto
                image={item.images[0]}
                decorative
                stage
                sizes={
                  products.length === 1
                    ? "(min-width: 1024px) 38vw, (min-width: 640px) 40vw, 88px"
                    : isFew
                      ? "(min-width: 1024px) 20vw, (min-width: 768px) 46vw, (min-width: 640px) 40vw, 88px"
                      : "(min-width: 1280px) 410px, (min-width: 640px) 31vw, 88px"
                }
                className={cn(
                  "aspect-square h-full w-full max-sm:min-h-20",
                  isFew ? "sm:aspect-[4/3]" : "sm:aspect-[4/3] sm:h-auto",
                  isPair && "md:max-lg:h-auto",
                )}
              />
              <span
                className={cn(
                  "block py-2.5",
                  !isFew && "sm:px-4 sm:pt-3.5 sm:pb-2",
                  isPair && "md:max-lg:px-4 md:max-lg:pt-3.5",
                )}
              >
                <span className="block text-card leading-snug font-semibold text-navy transition-colors duration-150 group-hover:text-blue">
                  {item.name}
                </span>
                {item.capacityLabel && (
                  <span className="figures block text-lg text-blue">{item.capacityLabel}</span>
                )}
                {isFew && (
                  <span className="mt-2 block max-w-[52ch] text-ink max-sm:hidden">
                    {item.shortDescription}
                  </span>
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
