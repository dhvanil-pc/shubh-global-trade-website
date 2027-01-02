import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { SHEETS } from "@/components/catalog/item-sheet";
import { ProductSheet } from "@/components/catalog/product-sheet";
import { shownSigns, SignLinks } from "@/components/catalog/sign-links";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { JumpNav } from "@/components/shared/jump-nav";
import { PageHeader } from "@/components/shared/page-header";
import { productPath, ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo/metadata";
import { listData } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/catalog";

export const generateMetadata = () => pageMetadata(ROUTES.products);

const CRUMBS = [{ label: "Products", href: ROUTES.products }];

/** The products of the first category first, then the next one. Products without a category come last. */
function inCategoryOrder(categories: Category[], products: Product[]): Product[] {
  const known = new Set(categories.map(({ id }) => id));
  return [
    ...categories.flatMap(({ id }) => products.filter((product) => product.categoryId === id)),
    ...products.filter(({ categoryId }) => !categoryId || !known.has(categoryId)),
  ];
}

/** Every product looks the same: no names of categories or notes in between (the owner asked for this). */
export default async function ProductsPage() {
  const { categories, products: all } = await getCatalog();
  const { h1, intro } = pageContent.products;
  const products = inCategoryOrder(categories, all);
  const signs = shownSigns(products);

  return (
    <>
      {products.length > 0 && <JsonLd data={listData(products, productPath)} />}
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} />
      {products.length === 0 && (
        <div className="page-width section-space">
          <EmptyCatalog what="products" />
        </div>
      )}
      {products.length > 1 && (
        <JumpNav
          label="Jump to a product"
          items={products.map((product) => ({ id: `product-${product.slug}`, name: product.name }))}
        />
      )}
      <div className={cn("page-width section-space pb-0!", SHEETS)}>
        {/* Pictures change sides all the way down the page. */}
        {products.map((product, index) => (
          <ProductSheet
            key={product.id}
            product={product}
            isFlipped={index % 2 === 1}
            isFirst={index === 0}
          />
        ))}
      </div>
      {/* What a visitor sees, each with the product that usually helps; it meets the quote band. */}
      {signs.length > 0 && (
        <div className="section-space pb-0!">
          <SignLinks signs={signs} />
        </div>
      )}
      <div className={signs.length > 0 ? undefined : "section-space pb-0!"}>
        <CtaBand />
      </div>
    </>
  );
}
