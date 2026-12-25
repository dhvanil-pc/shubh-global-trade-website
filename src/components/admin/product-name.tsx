import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export interface CategoryProduct {
  id: string;
  name: string;
  image: CatalogImage | null;
  categoryId: string | null;
  isPublished: boolean;
}

/** Photo, name, and whether visitors can see it, in the same words as the Products list. */
export function ProductName({ product, note }: { product: CategoryProduct; note?: string }) {
  return (
    <span className="flex min-w-0 flex-1 basis-56 items-center gap-3">
      <CatalogPhoto
        image={product.image ?? undefined}
        decorative
        stage
        sizes="56px"
        className="size-14 shrink-0 rounded-control [&_p]:hidden"
      />
      <span className="min-w-0">
        <span className="block leading-snug font-semibold text-navy">{product.name}</span>
        <span
          className={cn(
            "block max-md:text-[0.9375rem]",
            !note && product.isPublished ? "text-blue" : "text-slate",
          )}
        >
          {note ?? (product.isPublished ? "On website" : "Hidden")}
        </span>
      </span>
    </span>
  );
}
