"use client";

import { ArrowUpDown, ListChecks, Pencil, Plus } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminLink } from "@/components/admin/admin-link";
import { CategoryForm } from "@/components/admin/category-form";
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
        intro="Categories are the groups your products are listed under on the Products page."
      >
        {open?.kind !== "order" && (
          <Button
            type="button"
            disabled={open !== null}
            onClick={() => setOpen({ kind: "new" })}
            className="max-sm:w-full"
          >
            <Plus aria-hidden />
            Add category
          </Button>
        )}
      </AdminHeading>

      {open?.kind === "order" ? (
        <OrderList
          table="categories"
          items={categories}
          hasPhotos={false}
          hint="Visitors see the categories in this order on the Products page."
          onClose={(result) => {
            setOpen(null);
            setNotice(result);
          }}
        />
      ) : (
        <div className="space-y-3 md:space-y-5">
          {open?.kind === "new" && (
            <Panel title="New category" hint="Give it a name. You choose its products after that.">
              <CategoryForm category={null} productCount={0} nextOrder={nextOrder} onClose={closeForm} />
            </Panel>
          )}

          {categories.length === 0 && open?.kind !== "new" && (
            <p className="rounded-card bg-white p-6 text-lg">
              You have no categories yet. Press Add category to create the first one.
            </p>
          )}

          {loose.length > 0 && categories.length > 0 && (
            <Panel
              title={`${count(loose.length)} without a category`}
              hint="Choose a category for each one, so visitors find it in the right group."
            >
              <ul className="divide-y divide-line border-t-2 border-navy">
                {loose.map((product) => (
                  <li key={product.id} className="flex flex-wrap items-center gap-x-4 gap-y-2.5 py-3">
                    <ProductName product={product} />
                    <div className="max-sm:w-full">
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

          {categories.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-x-6">
              <p>Visitors see your categories in this order.</p>
              <Button
                type="button"
                variant="ghost"
                className="px-3 hover:bg-stage max-sm:-ml-3"
                disabled={open !== null}
                onClick={() => setOpen({ kind: "order" })}
              >
                <ArrowUpDown aria-hidden />
                Change order
              </Button>
            </div>
          )}

          {categories.map((category) => {
            const inside = current.filter((product) => product.categoryId === category.id);
            const isOpen = open !== null && "id" in open && open.id === category.id ? open.kind : null;
            return (
              <Panel
                key={category.id}
                title={category.name}
                hint={[count(inside.length), category.description].filter(Boolean).join(". ")}
                action={
                  !isOpen && (
                    <div className="flex gap-2 max-sm:w-full">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="px-4 max-sm:grow"
                        aria-label={`Choose products for ${category.name}`}
                        disabled={open !== null}
                        onClick={() => setOpen({ kind: "products", id: category.id })}
                      >
                        <ListChecks aria-hidden />
                        Choose products
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="px-4"
                        aria-label={`Edit ${category.name}`}
                        disabled={open !== null}
                        onClick={() => setOpen({ kind: "edit", id: category.id })}
                      >
                        <Pencil aria-hidden />
                        Edit
                      </Button>
                    </div>
                  )
                }
              >
                {isOpen === "edit" ? (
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
                ) : inside.length === 0 ? (
                  <p className="rounded-control border border-dashed border-control px-4 py-5">
                    No products here yet. Press Choose products to add some.
                  </p>
                ) : (
                  <ul className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                    {inside.map((product) => (
                      <li key={product.id}>
                        <AdminLink
                          href={`${ADMIN_ROUTES.products}/${product.id}`}
                          className="group flex h-full items-center gap-3 rounded-control bg-mist p-2 pr-3 transition-colors duration-150 hover:bg-stage"
                        >
                          <ProductName product={product} />
                        </AdminLink>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            );
          })}
        </div>
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
