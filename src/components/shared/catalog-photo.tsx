import Image from "next/image";
import type { CatalogImage } from "@/types/catalog";
import { cn } from "@/lib/utils";

/** Not the very edge, so the main subject keeps some space around it. */
const FOCUS = { left: "25%", right: "75%" } as const;

interface CatalogPhotoProps {
  image: CatalogImage | undefined;
  sizes: string;
  className?: string;
  /**
   * For the picture on the first screen: true loads it before everything else. "where-shown" does the same for a
   * picture that is left out on small screens, which then do not load it at all.
   */
  priority?: boolean | "where-shown";
  /** Set when the product name is already next to the photo in the same link. */
  decorative?: boolean;
  /** Puts a cut-out product on the pale blue stage instead of white. */
  stage?: boolean;
}

/** Fixed-shape photo frame. The parent class sets the aspect ratio, so nothing moves while loading. */
export function CatalogPhoto({ image, sizes, className, priority, decorative, stage }: CatalogPhotoProps) {
  const isCutOut = image?.fit === "contain";
  return (
    <div className={cn("relative overflow-hidden", stage ? "bg-stage" : "bg-white", className)}>
      {image ? (
        <Image
          src={image.src}
          alt={decorative ? "" : image.alt}
          fill
          sizes={sizes}
          preload={priority === true}
          fetchPriority={priority ? "high" : undefined}
          style={image.focus && ({ "--focus": FOCUS[image.focus] } as React.CSSProperties)}
          className={cn(
            isCutOut ? "object-contain p-[5%]" : "object-cover object-[var(--focus,50%)_50%]",
            isCutOut && stage && "on-stage",
          )}
        />
      ) : (
        <p className="absolute inset-0 grid place-items-center bg-stage p-4 text-center text-sm text-slate">
          Photo on request
        </p>
      )}
    </div>
  );
}
