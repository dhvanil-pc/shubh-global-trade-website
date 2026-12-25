"use client";

import { useState } from "react";
import { ProductName, type CategoryProduct } from "@/components/admin/product-name";
import { Button } from "@/components/ui/button";
import type { Category } from "@/types/catalog";

interface ProductPickerProps {
  category: Category;
  products: CategoryProduct[];
  categoryNames: Map<string, string>;
  onSave: (chosen: Set<string>) => void;
  onCancel: () => void;
}

/** All products with a tick box: ticked means it is in this category. Nothing changes until it is saved. */
export function ProductPicker({ category, products, categoryNames, onSave, onCancel }: ProductPickerProps) {
  const [chosen, setChosen] = useState(
    () => new Set(products.filter((item) => item.categoryId === category.id).map((item) => item.id)),
  );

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
      <legend className="mb-3 max-w-[60ch]">
        Tick the products that belong in {category.name}. A product can be in one category only, so ticking it
        moves it here.
      </legend>
      <ul className="grid gap-2 md:grid-cols-2">
        {products.map((product) => (
          <li key={product.id}>
            <label className="flex h-full cursor-pointer items-center gap-3 rounded-control border border-line p-2 pl-3.5 transition-colors duration-150 hover:border-blue has-checked:border-blue has-checked:bg-mist">
              <input
                type="checkbox"
                checked={chosen.has(product.id)}
                onChange={() => toggle(product.id)}
                className="size-6 shrink-0 cursor-pointer accent-blue"
              />
              <ProductName product={product} note={where(product)} />
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="button" onClick={() => onSave(chosen)}>
          Save products
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <p role="status" className="text-slate">
          {chosen.size} chosen
        </p>
      </div>
    </fieldset>
  );
}
