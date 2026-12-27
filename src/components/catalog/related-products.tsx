import Link from "next/link";
import { BLOCK, HEADING } from "@/components/catalog/detail-layout";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { productPath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import type { Product } from "@/types/catalog";

/** Up to three products as photo cards, under a product or a service. */
export function RelatedProducts({ products }: { products: Product[] }) {
  return (
    <nav aria-labelledby="related-heading" className={BLOCK}>
      <h2 id="related-heading" className={HEADING}>
        {pageContent.product.related}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-3 sm:gap-4 md:gap-6">
        {products.map((item) => (
          <li key={item.id}>
            <Link
              prefetch
              href={productPath(item.slug)}
              className="photo-zoom group grid h-full grid-cols-[5rem_minmax(0,1fr)] items-center gap-3 sm:block"
            >
              <CatalogPhoto
                image={item.images[0]}
                decorative
                stage
                sizes="(min-width: 640px) 31vw, 80px"
                className="aspect-[4/3] rounded-control"
              />
              <span className="block sm:mt-3">
                <span className="block text-card font-semibold text-navy">{item.name}</span>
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
