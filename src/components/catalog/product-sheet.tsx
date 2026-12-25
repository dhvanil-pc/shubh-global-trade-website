import Link from "next/link";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { ItemActions } from "@/components/shared/item-actions";
import { productPath } from "@/config/routes";
import { keySpecs } from "@/lib/catalog/specs";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

interface ProductSheetProps {
  product: Product;
  nameAs?: "h2" | "h3";
  nameId?: string;
  /** Puts the picture on the right on wide screens. */
  isFlipped?: boolean;
}

/** One product as a catalogue entry: large picture, capacity, and the figures buyers compare. */
export function ProductSheet({ product, nameAs: Name = "h3", nameId, isFlipped }: ProductSheetProps) {
  return (
    <article
      data-reveal=""
      className={cn(
        "grid gap-4 md:gap-6 lg:gap-14 xl:gap-20",
        isFlipped ? "lg:grid-cols-[1fr_1.15fr]" : "lg:grid-cols-[1.15fr_1fr]",
      )}
    >
      <Link
        prefetch
        href={productPath(product.slug)}
        tabIndex={-1}
        aria-hidden
        className={cn("photo-zoom block", isFlipped && "lg:order-last")}
      >
        <CatalogPhoto
          image={product.images[0]}
          decorative
          stage
          sizes="(min-width: 1280px) 680px, (min-width: 1024px) 52vw, 92vw"
          className="aspect-[3/2] rounded-card md:aspect-[4/3]"
        />
      </Link>
      <div className="flex flex-col justify-center">
        <Name id={nameId} className="text-title">
          <Link prefetch href={productPath(product.slug)} className="underline-offset-4 hover:underline">
            {product.name}
          </Link>
        </Name>
        {product.capacityLabel && (
          <p className="figures mt-2 text-h3 max-md:mt-1 text-blue">{product.capacityLabel}</p>
        )}
        <p className="mt-4 max-w-[52ch] text-ink max-md:mt-2.5">{product.shortDescription}</p>
        <dl className="mt-4 border-t-2 md:mt-6 border-navy">
          {keySpecs(product, 4).map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-2.5"
            >
              <dt className="text-slate">{row.label}</dt>
              <dd className="figures text-right text-lg text-navy">{row.value}</dd>
            </div>
          ))}
        </dl>
        <ItemActions
          slug={product.slug}
          name={product.name}
          href={productPath(product.slug)}
          className="mt-5 max-w-md md:mt-7"
        />
      </div>
    </article>
  );
}
