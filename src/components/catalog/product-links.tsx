import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { productPath } from "@/config/routes";
import type { Product } from "@/types/catalog";

export function ProductLinks({ products }: { products: Product[] }) {
  return (
    <ul className="border-t-2 border-navy">
      {products.map((product) => (
        <li key={product.id} className="border-b border-line">
          <Link
            prefetch
            href={productPath(product.slug)}
            className="group flex min-h-16 flex-wrap items-center justify-between gap-x-6 py-3 text-navy"
          >
            <span className="text-lg font-semibold underline-offset-4 group-hover:underline md:text-xl">
              {product.name}
            </span>
            <span className="flex items-center gap-4 text-blue">
              {product.capacityLabel && (
                <span className="figures text-lg md:text-xl">{product.capacityLabel}</span>
              )}
              <ArrowRight
                aria-hidden
                className="size-5 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-1"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
