"use client";

import { SlidersHorizontal } from "lucide-react";
import { AdminLink } from "@/components/admin/admin-link";
import { ListFrame } from "@/components/admin/lists/list-frame";
import { ItemRow, RowList, Thumbnail } from "@/components/admin/lists/list-row";
import type { NoticeContent } from "@/components/admin/notice";
import { ADMIN_ROUTES } from "@/config/admin";
import { productPath } from "@/config/routes";
import type { ProductSummary } from "@/lib/admin/queries";

const NO_CATEGORY = "none";

interface ProductListProps {
  products: ProductSummary[];
  categories: { id: string; name: string }[];
  initialNotice: NoticeContent | null;
}

export function ProductList({ products, categories, initialNotice }: ProductListProps) {
  const hasLoose = products.some(({ categoryId }) => !categoryId);
  return (
    <ListFrame
      table="products"
      noun="product"
      items={products}
      addHref={`${ADMIN_ROUTES.products}/new`}
      initialNotice={initialNotice}
      orderHint="The first three products that are on the website show on your homepage. The Products page uses the same order inside each category."
      searchIn={(product) => `${product.name} ${product.categoryName ?? ""} ${product.capacityLabel ?? ""}`}
      group={{
        param: "category",
        label: "Category",
        all: "All categories",
        options: [
          ...categories.map(({ id, name }) => ({ value: id, label: name })),
          ...(hasLoose ? [{ value: NO_CATEGORY, label: "No category" }] : []),
        ],
        of: (product) => product.categoryId ?? NO_CATEGORY,
      }}
    >
      {(shown, { change }) => (
        <RowList>
          {shown.map((product) => (
            <ItemRow
              key={product.id}
              name={product.name}
              editHref={`${ADMIN_ROUTES.products}/${product.slug}`}
              publicHref={productPath(product.slug)}
              thumbnail={<Thumbnail image={product.image} />}
              isPublished={product.isPublished}
              onChange={(isPublished) => change(product, isPublished)}
              detail={
                // The line between them stands outside the box, and so is gone, when the size starts a new line.
                <p className="mt-0.5 flex flex-wrap items-center gap-x-5 overflow-hidden text-slate">
                  <span>{product.categoryName ?? "No category"}</span>
                  {product.capacityLabel && (
                    <span className="figures relative text-ink before:absolute before:-left-2.5 before:-translate-x-1/2 before:font-normal before:text-control before:content-['|']">
                      {product.capacityLabel}
                    </span>
                  )}
                </p>
              }
              aside={<ModelsLink product={product} />}
            />
          ))}
        </RowList>
      )}
    </ListFrame>
  );
}

/** Opens the Product Range with only the models of this product. */
function ModelsLink({ product }: { product: ProductSummary }) {
  const count = product.modelCount;
  const words = count === 0 ? "No models" : `${count} model${count === 1 ? "" : "s"}`;
  return (
    <AdminLink
      href={`${ADMIN_ROUTES.models}?product=${product.id}`}
      aria-label={`${words} of ${product.name}`}
      className="relative z-10 inline-flex min-h-11 items-center gap-2 rounded-control text-[0.9375rem] font-medium text-slate transition-colors duration-150 hover:text-blue lg:min-h-10"
    >
      <SlidersHorizontal aria-hidden className="size-4 shrink-0" />
      {words}
    </AdminLink>
  );
}
