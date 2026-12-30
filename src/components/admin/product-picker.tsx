"use client";

import { useState } from "react";
import { SearchBox } from "@/components/admin/lists/list-tools";
import { ProductName, type CategoryProduct } from "@/components/admin/product-name";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { Button } from "@/components/ui/button";
import type { Category } from "@/types/catalog";

/** A longer list gets a search box. */
const SEARCH_FROM = 9;

interface ProductPickerProps {
  category: Category;
  products: CategoryProduct[];
  categoryNames: Map<string, string>;
  onSave: (chosen: Set<string>) => void;
  onCancel: () => void;
}

/** All products with a tick box: ticked means it is in this category. Nothing changes until it is saved. */
export function ProductPicker({ category, products, categoryNames, onSave, onCancel }: ProductPickerProps) {
  const [before] = useState(
    () => new Set(products.filter((item) => item.categoryId === category.id).map((item) => item.id)),
  );
  const [chosen, setChosen] = useState(before);
  const isDirty = before.size !== chosen.size || [...chosen].some((id) => !before.has(id));

  const [words, setWords] = useState("");
  const found = products.filter(({ name }) => name.toLowerCase().includes(words.toLowerCase()));

  function toggle(id: string) {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  }

  function where(product: CategoryProduct) {
    if (chosen.has(product.id)) return `In ${category.name}`;
    if (product.categoryId === category.id) return "Will have no category";
    return `In ${(product.categoryId && categoryNames.get(product.categoryId)) || "no category"}`;
  }

  return (
    <fieldset>
      <UnsavedGuard isDirty={isDirty} />
      <legend className="mb-3 max-w-[80ch] text-slate">
        Tick the products that belong in {category.name}. Ticking one takes it out of its old category.
      </legend>
      {products.length > SEARCH_FROM && (
        <SearchBox label="Search products" value={words} onSearch={setWords} className="mb-3 max-w-sm" />
      )}
      {found.length === 0 && <p className="text-slate">No product has &quot;{words}&quot; in its name.</p>}
      <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {found.map((product) => (
          <li key={product.id}>
            <label className="flex h-full cursor-pointer items-center gap-3 rounded-control border border-line p-2 pl-3 transition-colors duration-150 hover:border-blue has-checked:border-blue has-checked:bg-mist">
              <input
                type="checkbox"
                checked={chosen.has(product.id)}
                onChange={() => toggle(product.id)}
                className="size-5 shrink-0 cursor-pointer accent-blue"
              />
              <ProductName product={product} note={where(product)} />
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Button type="button" onClick={() => onSave(chosen)}>
          Save products
        </Button>
        <Button type="button" variant="outline" data-leave="" onClick={onCancel}>
          Cancel
        </Button>
        <p role="status" className="text-slate">
          {chosen.size} chosen
        </p>
      </div>
    </fieldset>
  );
}
