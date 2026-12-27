"use client";

import { ChevronDown, ListChecks, Pencil, Plus, X } from "lucide-react";
import { useId, useState } from "react";
import { AdminLink } from "@/components/admin/admin-link";
import { ProductName, type CategoryProduct } from "@/components/admin/product-name";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/config/admin";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/catalog";

interface CategoryCardProps {
  category: Category;
  /** The products inside. */
  products: CategoryProduct[];
  /** Something else on the page is open, so the buttons wait. */
  isLocked: boolean;
  /** The form or the product list, while one of them is open. It takes the place of the products. */
  editor: React.ReactNode;
  onEdit: () => void;
  onManage: () => void;
  onRemove: (product: CategoryProduct) => void;
}

/** One category that opens and closes: its name, the number of products, and the products themselves. */
export function CategoryCard(props: CategoryCardProps) {
  const { category, products, isLocked, editor, onEdit, onManage, onRemove } = props;
  const [isFolded, setIsFolded] = useState(false);
  const id = useId();
  const isOpen = Boolean(editor) || !isFolded;
  const { name } = category;
  return (
    <section aria-labelledby={`${id}-name`} className="admin-card">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 pr-3 pl-2 md:pr-4">
        <h2 id={`${id}-name`} className="min-w-0 flex-1 basis-60 text-panel">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`${id}-content`}
            disabled={Boolean(editor)}
            onClick={() => setIsFolded(!isFolded)}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-control px-2 text-left transition-colors duration-150 enabled:hover:text-blue"
          >
            <ChevronDown
              aria-hidden
              className={cn(
                "size-5 shrink-0 text-blue transition-transform duration-200",
                !isOpen && "-rotate-90",
              )}
            />
            <span className="min-w-0">{name}</span>
            <span
              className={cn(
                "figures shrink-0 rounded-full px-2.5 py-0.5 text-sm font-semibold",
                products.length > 0 ? "bg-blue-soft text-blue" : "bg-orange-soft text-orange",
              )}
            >
              {products.length === 0 ? "Empty" : products.length}
              {products.length > 0 && (
                <span className="sr-only">{products.length === 1 ? " product" : " products"}</span>
              )}
            </span>
          </button>
        </h2>
        {!editor && (
          <div className="flex gap-2 max-sm:w-full max-sm:px-2 max-sm:pb-1 max-[22.5rem]:[&_svg]:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="px-3.5 max-sm:grow"
              aria-label={`Manage products in ${name}`}
              disabled={isLocked}
              onClick={onManage}
            >
              <ListChecks aria-hidden className="size-4.5!" />
              Manage products
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="px-3.5"
              aria-label={`Edit ${name}`}
              disabled={isLocked}
              onClick={onEdit}
            >
              <Pencil aria-hidden className="size-4!" />
              Edit
            </Button>
          </div>
        )}
      </div>
      <div id={`${id}-content`} hidden={!isOpen} className="px-4 pb-4 md:px-5">
        {editor || (
          <>
            {category.description && <p className="mb-3 max-w-[80ch] text-slate">{category.description}</p>}
            {products.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-control border border-dashed border-control px-4 py-3">
                <p className="text-slate">No products yet. Visitors do not see an empty category.</p>
                <Button type="button" variant="ghost" size="sm" disabled={isLocked} onClick={onManage}>
                  <Plus aria-hidden />
                  Add products
                </Button>
              </div>
            ) : (
              <ul className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <li
                    key={product.id}
                    className="group/product flex items-center rounded-control border border-line transition-colors duration-150 hover:border-sky hover:bg-canvas"
                  >
                    <AdminLink
                      href={`${ADMIN_ROUTES.products}/${product.slug}`}
                      className="flex min-w-0 grow items-center rounded-control p-2"
                    >
                      <ProductName product={product} />
                    </AdminLink>
                    <button
                      type="button"
                      title="Take out of this category"
                      aria-label={`Take ${product.name} out of ${name}`}
                      disabled={isLocked}
                      onClick={() => onRemove(product)}
                      className="mr-1 grid size-11 shrink-0 place-items-center rounded-control text-slate transition-colors duration-150 enabled:hover:bg-error-soft enabled:hover:text-error disabled:opacity-40 lg:size-9"
                    >
                      <X aria-hidden className="size-4.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}
