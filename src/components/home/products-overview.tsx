import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { ItemActions } from "@/components/shared/item-actions";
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
                <ProductCard key={product.id} product={product} />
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

/**
 * Picture, name, size, use, then what to do. White on the pale section, so it needs no border.
 * On phones the text keeps room for three lines, so every card is equally high.
 */
function ProductCard({ product }: { product: Product }) {
  return (
    <li data-reveal="" className="group relative flex flex-col overflow-hidden rounded-card bg-white">
      <CatalogPhoto
        image={product.images[0]}
        decorative
        stage
        sizes="(min-width: 1280px) 400px, (min-width: 768px) 32vw, 100vw"
        className="photo-zoom aspect-[3/2] sm:max-md:aspect-[2/1] md:max-lg:aspect-[4/5] lg:aspect-square [&_img]:object-[50%_62%] [&_img.on-stage]:p-[3%]"
      />
      <div className="flex grow flex-col p-[min(1rem,4.5vw)] md:max-lg:p-4 lg:p-6">
        <h3 className="text-card underline-offset-4 group-hover:underline">{product.name}</h3>
        {product.capacityLabel && (
          <p className="figures mt-1.5 text-xl text-blue max-md:mt-0.5">{product.capacityLabel}</p>
        )}
        <p className="mt-2.5 mb-6 text-ink max-md:mt-2 max-md:mb-4 max-md:min-h-[3lh] max-md:leading-normal">
          {product.shortDescription}
        </p>
        <ItemActions
          slug={product.slug}
          name={product.name}
          href={productPath(product.slug)}
          coversCard
          className="mt-auto"
        />
      </div>
    </li>
  );
}
