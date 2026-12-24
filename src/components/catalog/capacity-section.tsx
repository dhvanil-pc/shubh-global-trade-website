import Link from "next/link";
import { CapacityExplorer } from "@/components/catalog/capacity-explorer";
import { SectionHeading } from "@/components/shared/section-heading";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { ROUTES } from "@/config/routes";
import { homeContent } from "@/content/home";
import { byCapacity } from "@/lib/catalog/specs";
import type { Category, Product } from "@/types/catalog";

interface CapacitySectionProps {
  products: Product[];
  categories: Category[];
  /** The products page already has this wording in its header. */
  showHeading?: boolean;
}

export function CapacitySection({ products, categories, showHeading = true }: CapacitySectionProps) {
  const { heading, intro, link, purposes, plainHeading: capacityTitle } = homeContent.capacity;
  const slugOf = new Map(categories.map((category) => [category.id, category.slug]));
  /** Only what the chart needs is sent to the browser. */
  const chartProducts = byCapacity(products).map(
    ({ id, slug, name, images, capacityLabel, capacityMinLph, capacityMaxLph, categoryId }) => ({
      id,
      slug,
      name,
      images: images.slice(0, 1),
      capacityLabel,
      capacityMinLph,
      capacityMaxLph,
      purpose: purposes[(categoryId && slugOf.get(categoryId)) || ""] ?? null,
    }),
  );
  return (
    <section
      aria-labelledby={showHeading ? "capacity-heading" : undefined}
      aria-label={showHeading ? undefined : heading}
      data-animate=""
      className="on-navy overflow-x-clip bg-navy text-white"
    >
      <div className={showHeading ? "page-width section-space" : "page-width pt-2 pb-11 md:pb-16 xl:pb-20"}>
        {showHeading && (
          <div className="mb-5 md:mb-8 lg:mb-10">
            <SectionHeading id="capacity-heading" heading={heading} intro={intro} />
          </div>
        )}
        {!showHeading && <h2 className="sr-only">{capacityTitle}</h2>}
        {products.length > 0 ? (
          <CapacityExplorer products={chartProducts} />
        ) : (
          <EmptyCatalog what="products" />
        )}
        {showHeading && (
          <Link
            href={ROUTES.products}
            className="text-link mt-8 inline-flex min-h-12 items-center text-lede font-semibold max-md:mt-3 max-md:text-base"
          >
            {link}
          </Link>
        )}
      </div>
    </section>
  );
}
