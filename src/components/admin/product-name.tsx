import { Thumbnail } from "@/components/admin/lists/list-row";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export interface CategoryProduct {
  id: string;
  slug: string;
  name: string;
  image: CatalogImage | null;
  categoryId: string | null;
  isPublished: boolean;
}

/** Photo, name, and whether visitors can see it, in the same words as the Products list. */
export function ProductName({ product, note }: { product: CategoryProduct; note?: string }) {
  return (
    <span className="flex min-w-0 flex-1 basis-48 items-center gap-3">
      <Thumbnail image={product.image} className="size-12" />
      <span className="min-w-0">
        <span className="block leading-snug font-semibold text-navy transition-colors duration-150 group-hover/product:text-blue">
          {product.name}
        </span>
        <span
          className={cn("block text-[0.9375rem]", !note && product.isPublished ? "text-blue" : "text-slate")}
        >
          {note ?? (product.isPublished ? "On website" : "Hidden")}
        </span>
      </span>
    </span>
  );
}
