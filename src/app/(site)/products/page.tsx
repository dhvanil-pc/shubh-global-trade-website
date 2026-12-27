import Link from "next/link";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { ProductSheet } from "@/components/catalog/product-sheet";
import { SpecNote } from "@/components/catalog/spec-table";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { CtaBand } from "@/components/shared/cta-band";
import { ItemActions } from "@/components/shared/item-actions";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { productPath, ROUTES, servicePath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo/metadata";
import { listData } from "@/lib/seo/structured-data";
import type { Category, Product, Service } from "@/types/catalog";

export const generateMetadata = () => pageMetadata(ROUTES.products);

const CRUMBS = [{ label: "Products", href: ROUTES.products }];
/** Pumps are sold through the pump service, so an empty pump category points there. */
const PUMP_CATEGORY = "pressure-pump";
const PUMP_SERVICE = "pressure-pump-service";

interface ProductGroup {
  slug: string;
  name: string;
  description: string;
  products: Product[];
}

function groupByCategory(categories: Category[], products: Product[]): ProductGroup[] {
  const groups: ProductGroup[] = categories
    .map((category) => ({
      ...category,
      products: products.filter((product) => product.categoryId === category.id),
    }))
    .filter((group) => group.products.length > 0);
  const known = new Set(categories.map((category) => category.id));
  const other = products.filter((product) => !product.categoryId || !known.has(product.categoryId));
  if (other.length > 0)
    groups.push({ slug: "other", name: "Other products", description: "", products: other });
  return groups;
}

export default async function ProductsPage() {
  const { categories, products, services } = await getCatalog();
  const { h1, intro } = pageContent.products;
  const groups = groupByCategory(categories, products);
  /** Pictures change sides all the way down the page, across the categories. */
  const position = new Map(
    groups.flatMap((group) => group.products).map((product, index) => [product.id, index]),
  );
  /* With several categories each needs its name, or a product looks like part of the one above. */
  const hasHeadings = groups.length > 1;
  const pumpCategory = categories.find((category) => category.slug === PUMP_CATEGORY);
  const pumpService = services.find((service) => service.slug === PUMP_SERVICE);
  const showPumps = pumpCategory && pumpService && !groups.some((group) => group.slug === PUMP_CATEGORY);

  return (
    <>
      {products.length > 0 && (
        <JsonLd
          data={listData(
            groups.flatMap((group) => group.products),
            productPath,
          )}
        />
      )}
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} />
      {products.length > 1 && (
        <nav aria-label="Jump to a product" className="page-width pt-5 md:pt-8">
          <ul className="flex flex-wrap gap-2">
            {groups
              .flatMap((group) => group.products)
              .map((product) => (
                <li key={product.id}>
                  <Link
                    href={`#product-${product.slug}`}
                    className="inline-flex min-h-11 items-center rounded-control bg-mist px-3.5 font-semibold text-navy hover:text-blue"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      )}
      {products.length === 0 && (
        <div className="page-width section-space">
          <EmptyCatalog what="products" />
        </div>
      )}

      {groups.map((group) => (
        <section
          key={group.slug}
          id={group.slug}
          aria-labelledby={`${group.slug}-heading`}
          className="page-width section-space pb-0!"
        >
          {hasHeadings && <CategoryHeading group={group} />}
          <div className="space-y-10 md:space-y-16 xl:space-y-24">
            {group.products.map((product) => (
              <ProductSheet
                key={product.id}
                product={product}
                nameAs={hasHeadings ? "h3" : "h2"}
                nameId={hasHeadings ? undefined : `${group.slug}-heading`}
                isFlipped={position.get(product.id)! % 2 === 1}
              />
            ))}
          </div>
        </section>
      ))}

      {products.length > 0 && (
        <div className="page-width">
          <SpecNote className="mt-8 md:mt-10" />
        </div>
      )}
      {showPumps && <PumpEntry category={pumpCategory} service={pumpService} />}
      <div className="section-space pb-0!">
        <CtaBand />
      </div>
    </>
  );
}

function CategoryHeading({ group }: { group: ProductGroup }) {
  return (
    <div className="mb-6 md:mb-8 xl:mb-12">
      <h2 id={`${group.slug}-heading`} className="text-h2">
        {group.name}
      </h2>
      {group.description && <p className="mt-2 text-lede text-ink md:mt-3">{group.description}</p>}
    </div>
  );
}

function PumpEntry({ category, service }: { category: Category; service: Service }) {
  return (
    <section id={category.slug} aria-labelledby="pumps-heading" className="page-width section-space pb-0!">
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-14 xl:gap-20">
        <CatalogPhoto
          image={service.images[0]}
          stage
          sizes="(min-width: 1280px) 680px, (min-width: 1024px) 52vw, 92vw"
          className="aspect-[3/2] rounded-card md:aspect-[4/3] lg:aspect-[16/9]"
        />
        <div className="flex flex-col items-start justify-center">
          <h2 id="pumps-heading" className="text-h2">
            {category.name}
          </h2>
          <p className="mt-2.5 max-w-[52ch] md:mt-4 text-lede text-ink">{service.shortDescription}</p>
          <ItemActions
            slug={service.slug}
            name={service.name}
            href={servicePath(service.slug)}
            className="mt-5 w-full md:mt-7 max-w-md"
          />
        </div>
      </div>
    </section>
  );
}
