"use client";

import { Plus } from "lucide-react";
import { AdminLink } from "@/components/admin/admin-link";
import { ListFrame } from "@/components/admin/lists/list-frame";
import { ItemRow, RowList, Thumbnail } from "@/components/admin/lists/list-row";
import type { NoticeContent } from "@/components/admin/notice";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/config/admin";
import type { ModelSummary, ProductSummary } from "@/lib/admin/queries";

const addTo = (productId: string) => `${ADMIN_ROUTES.models}/new?product=${productId}`;

interface ModelListProps {
  models: ModelSummary[];
  products: ProductSummary[];
  initialNotice: NoticeContent | null;
}

/**
 * Every model under its product, in the order of the Products page. A product without models still shows, with
 * a button to add the first one.
 */
export function ModelList({ models, products, initialNotice }: ModelListProps) {
  return (
    <ListFrame
      table="product_models"
      noun="model"
      items={models}
      addHref={`${ADMIN_ROUTES.models}/new`}
      initialNotice={initialNotice}
      orderHint="Each product page shows its own models in this order."
      searchIn={(model) => `${model.name} ${model.productName} ${model.capacity ?? ""} ${model.price ?? ""}`}
      group={{
        param: "product",
        label: "Product",
        all: "All products",
        options: products.map(({ id, name }) => ({ value: id, label: name })),
        of: (model) => model.productId,
        addHref: addTo,
      }}
    >
      {(shown, { change, group, isNarrowed }) => {
        const filled = products
          .map((product) => ({ product, own: shown.filter(({ productId }) => productId === product.id) }))
          .filter(({ own }) => own.length > 0);
        const empty = group || isNarrowed ? [] : products.filter(({ modelCount }) => modelCount === 0);
        return (
          <div className="space-y-4">
            {filled.map(({ product, own }) => (
              <section key={product.id} aria-labelledby={`models-${product.id}`}>
                <GroupHeading product={product} />
                <RowList>
                  {own.map((model) => (
                    <ItemRow
                      key={model.id}
                      headingAs="h3"
                      name={model.name}
                      editHref={`${ADMIN_ROUTES.models}/${model.id}`}
                      thumbnail={<Thumbnail image={model.image} />}
                      isPublished={model.isPublished}
                      onChange={(isPublished) => change(model, isPublished)}
                      detail={
                        <p className="mt-0.5 text-slate">
                          {[model.capacity, model.price].filter(Boolean).join(", ") || "No capacity given"}
                        </p>
                      }
                    />
                  ))}
                </RowList>
              </section>
            ))}
            {empty.length > 0 && (
              <section aria-labelledby="without-models" className="admin-card p-4">
                <h2 id="without-models" className="text-lg">
                  Products without models
                </h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {empty.map(({ id, name }) => (
                    <li key={id}>
                      <Button asChild variant="outline" size="sm" className="border-line">
                        <AdminLink href={addTo(id)} aria-label={`Add a model to ${name}`}>
                          <Plus aria-hidden />
                          {name}
                        </AdminLink>
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        );
      }}
    </ListFrame>
  );
}

function GroupHeading({ product }: { product: ProductSummary }) {
  const { id, slug, name, modelCount } = product;
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-1">
      <h2 id={`models-${id}`} className="text-lg">
        <AdminLink
          href={`${ADMIN_ROUTES.products}/${slug}`}
          className="transition-colors duration-150 hover:text-blue"
        >
          {name}
        </AdminLink>
      </h2>
      <span className="figures rounded-full bg-stage px-2.5 py-0.5 text-sm text-navy">
        {modelCount} model{modelCount === 1 ? "" : "s"}
      </span>
      <Button asChild variant="ghost" size="sm" className="ml-auto hover:bg-stage">
        <AdminLink href={addTo(id)} aria-label={`Add a model to ${name}`}>
          <Plus aria-hidden />
          <span>
            Add<span className="max-sm:sr-only"> model</span>
          </span>
        </AdminLink>
      </Button>
    </div>
  );
}
