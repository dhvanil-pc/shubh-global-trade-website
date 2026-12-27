import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { OverviewCard } from "@/components/shared/overview-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { productPath, ROUTES } from "@/config/routes";
import { homeContent } from "@/content/home";
import type { Product } from "@/types/catalog";

/** The first three products in the order set in the admin panel. The rest are one click away. */
const SHOWN = 3;

export function ProductsOverview({ products }: { products: Product[] }) {
  const { heading, intro, link } = homeContent.products;
  return (
    <section aria-labelledby="products-heading" className="bg-mist">
      <div className="page-width section-space">
        <SectionHeading
          id="products-heading"
          heading={heading}
          intro={intro}
          action={
            products.length > 0 && (
              <Button asChild size="lg" className="max-md:w-full">
                <Link prefetch href={ROUTES.products}>
                  {link}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            )
          }
        >
          {products.length > 0 ? (
            <ul className="grid gap-4 md:grid-cols-3 md:gap-4.5 xl:gap-7">
              {products.slice(0, SHOWN).map((product) => (
                <OverviewCard
                  key={product.id}
                  name={product.name}
                  slug={product.slug}
                  href={productPath(product.slug)}
                  image={product.images[0]}
                  capacity={product.capacityLabel}
                  text={product.shortDescription}
                  className="bg-white"
                />
              ))}
            </ul>
          ) : (
            <EmptyCatalog what="products" />
          )}
        </SectionHeading>
      </div>
    </section>
  );
}
