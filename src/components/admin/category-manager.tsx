"use client";

import { ArrowUpDown, Plus } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { AdminHeading } from "@/components/admin/admin-heading";
import { CategoryCard } from "@/components/admin/category-card";
import { CategoryForm } from "@/components/admin/category-form";
import { EmptyList } from "@/components/admin/lists/list-tools";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { OrderList } from "@/components/admin/order-list";
import { Panel } from "@/components/admin/panel";
import { ProductName, type CategoryProduct } from "@/components/admin/product-name";
import { ProductPicker } from "@/components/admin/product-picker";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { moveProducts } from "@/lib/admin/category-actions";
import type { Category } from "@/types/catalog";

interface Move {
  productId: string;
  categoryId: string | null;
}

interface CategoryManagerProps {
  categories: Category[];
  products: CategoryProduct[];
  /** The place of a new category: after all the others. */
  nextOrder: number;
}

/** What is open on the page. One thing at a time, so typed words are never lost by opening another. */
type Open = { kind: "new" } | { kind: "order" } | { kind: "edit" | "products"; id: string } | null;

const count = (amount: number) => `${amount} ${amount === 1 ? "product" : "products"}`;

/** Categories with their products inside. Products move between categories without leaving the page. */
export function CategoryManager({ categories, products, nextOrder }: CategoryManagerProps) {
  const [open, setOpen] = useState<Open>(null);
  const [notice, setNotice] = useState<NoticeContent | null>(null);
  const [, startTransition] = useTransition();
  /** Products move at once; they go back by themselves if the change could not be saved. */
  const [current, showMoves] = useOptimistic(products, (list, moves: Move[]) => {
    const targets = new Map(moves.map((move) => [move.productId, move.categoryId]));
    return list.map((item) =>
      targets.has(item.id) ? { ...item, categoryId: targets.get(item.id) ?? null } : item,
    );
  });

  const known = new Set(categories.map((category) => category.id));
  const loose = current.filter((product) => !product.categoryId || !known.has(product.categoryId));
  const names = new Map(categories.map((category) => [category.id, category.name]));

  function move(moves: Move[], text: string, canUndo = true) {
    const before = moves.map(({ productId }) => ({
      productId,
      categoryId: products.find((product) => product.id === productId)?.categoryId ?? null,
    }));
    startTransition(async () => {
      showMoves(moves);
      const result = await moveProducts(moves).catch(() => null);
      setNotice(
        result?.ok
          ? { ok: true, text, undo: canUndo ? () => move(before, "Changed back.", false) : undefined }
          : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
      );
    });
  }

  function closeForm(done?: string) {
    setOpen(null);
    if (done) setNotice({ ok: true, text: done });
  }

  function saveProducts(category: Category, chosen: Set<string>) {
    setOpen(null);
    const moves = current.flatMap((product): Move[] => {
      const isHere = product.categoryId === category.id;
      if (isHere === chosen.has(product.id)) return [];
      return [{ productId: product.id, categoryId: isHere ? null : category.id }];
    });
    if (moves.length > 0) move(moves, `${category.name} now has ${count(chosen.size)}.`);
  }

  return (
    <>
      <AdminHeading
        title="Categories"
        intro="Groups that keep similar products together. A product can be in one group."
      >
        {open?.kind !== "order" && (
          <div className="flex flex-wrap gap-2.5 max-sm:w-full">
            {categories.length > 1 && (
              <Button
                type="button"
                variant="outline"
                disabled={open !== null}
                onClick={() => setOpen({ kind: "order" })}
                className="px-4 max-sm:grow"
              >
                <ArrowUpDown aria-hidden />
                Change order
              </Button>
            )}
            <Button
              type="button"
              disabled={open !== null}
              onClick={() => setOpen({ kind: "new" })}
              className="px-5 max-sm:grow"
            >
              <Plus aria-hidden />
              Add category
            </Button>
          </div>
        )}
      </AdminHeading>

      {open?.kind === "order" ? (
        <OrderList
          table="categories"
          items={categories}
          hint="The Products page shows the products of the first category first."
          onClose={(result) => {
            setOpen(null);
            setNotice(result);
          }}
        />
      ) : (
        <div className="space-y-3 md:space-y-4">
          {open?.kind === "new" && (
            <Panel title="New category" hint="You choose its products after adding it.">
              <CategoryForm category={null} productCount={0} nextOrder={nextOrder} onClose={closeForm} />
            </Panel>
          )}

          {categories.length === 0 && open?.kind !== "new" && (
            <EmptyList>You have no categories yet. Press Add category to create the first one.</EmptyList>
          )}

          {loose.length > 0 && categories.length > 0 && (
            <Panel
              title={`${count(loose.length)} without a category`}
              hint="Choose where each one belongs, so visitors find it in the right group."
            >
              <ul className="-my-1 divide-y divide-line">
                {loose.map((product) => (
                  <li key={product.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                    <ProductName product={product} />
                    <div className="max-sm:w-full sm:w-64">
                      <NativeSelect
                        aria-label={`Category for ${product.name}`}
                        value=""
                        onChange={(event) =>
                          move(
                            [{ productId: product.id, categoryId: event.target.value }],
                            `${product.name} is now in ${names.get(event.target.value)}.`,
                          )
                        }
                        className="font-semibold text-blue"
                      >
                        <option value="" disabled>
                          Choose a category
                        </option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {categories.map((category) => {
            const inside = current.filter((product) => product.categoryId === category.id);
            const isOpen = open !== null && "id" in open && open.id === category.id ? open.kind : null;
            return (
              <CategoryCard
                key={category.id}
                category={category}
                products={inside}
                isLocked={open !== null}
                onEdit={() => setOpen({ kind: "edit", id: category.id })}
                onManage={() => setOpen({ kind: "products", id: category.id })}
                onRemove={(product) =>
                  move(
                    [{ productId: product.id, categoryId: null }],
                    `${product.name} is no longer in ${category.name}.`,
                  )
                }
                editor={
                  isOpen === "edit" ? (
                    <CategoryForm
                      category={category}
                      productCount={inside.length}
                      nextOrder={nextOrder}
                      onClose={closeForm}
                    />
                  ) : isOpen === "products" ? (
                    <ProductPicker
                      category={category}
                      products={current}
                      categoryNames={names}
                      onSave={(chosen) => saveProducts(category, chosen)}
                      onCancel={() => setOpen(null)}
                    />
                  ) : null
                }
              />
            );
          })}
        </div>
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
