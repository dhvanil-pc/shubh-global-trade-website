import { ItemSheet, SHEET_LIST } from "@/components/catalog/item-sheet";
import { productPath } from "@/config/routes";
import { keySpecs } from "@/lib/catalog/specs";
import type { Product } from "@/types/catalog";

interface ProductSheetProps {
  product: Product;
  isFlipped?: boolean;
  isFirst?: boolean;
}

/** One product as a catalogue entry: large picture, capacity, and the figures buyers compare. */
export function ProductSheet({ product, ...layout }: ProductSheetProps) {
  const rows = keySpecs(product, 4);
  return (
    <ItemSheet
      {...layout}
      id={`product-${product.slug}`}
      name={product.name}
      slug={product.slug}
      href={productPath(product.slug)}
      image={product.images[0]}
      capacity={product.capacityLabel}
      text={product.shortDescription}
    >
      {rows.length > 0 && (
        <dl className={SHEET_LIST}>
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-2.5"
            >
              <dt className="text-slate">{row.label}</dt>
              <dd className="figures text-right text-lg text-navy">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </ItemSheet>
  );
}
