import type { Product } from "@/types/catalog";

/** Smallest systems first. Products without an hourly capacity come last. */
export function byCapacity(products: Product[]): Product[] {
  return products.toSorted(
    (a, b) => (a.capacityMinLph ?? Infinity) - (b.capacityMinLph ?? Infinity) || a.sortOrder - b.sortOrder,
  );
}

/** The rows a buyer compares first: technical figures only, without the capacity shown above them. */
export function keySpecs(product: Product, count: number) {
  return product.specifications
    .filter((row) => !/output range|^capacity$|purification capacity|warranty|install/i.test(row.label))
    .slice(0, count);
}
