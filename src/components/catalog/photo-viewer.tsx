"use client";

import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

interface WholePhotoProps {
  image: CatalogImage;
  sizes: string;
  className?: string;
  decorative?: boolean;
}

/** The whole photo, never cropped. A cut-out keeps the pale stage behind it. */
export function WholePhoto({ image, sizes, className, decorative = true }: WholePhotoProps) {
  return (
    <CatalogPhoto
      image={{ ...image, fit: "contain" }}
      decorative={decorative}
      stage={image.fit === "contain"}
      sizes={sizes}
      className={cn("aspect-[4/3]", image.fit === "cover" && "bg-mist", className)}
    />
  );
}

/**
 * The window that shows photos of a product or service in full, with zoom. `open` shows one of them; the photos
 * are drawn, and so loaded, only from then on.
 */
export function usePhotoViewer(images: CatalogImage[]) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [isZoomed, setZoomed] = useState(false);
  const index = shown ?? 0;
  const image = shown === null ? undefined : (images[index] ?? images[0]);

  function open(start: number) {
    // Draw the photo first, so the window opens with its buttons in place.
    flushSync(() => setShown(start));
    dialogRef.current?.showModal();
  }

  function move(step: number) {
    if (images.length < 2) return;
    setZoomed(false);
    setShown((index + step + images.length) % images.length);
  }

  const viewer = (
    <dialog
      ref={dialogRef}
      aria-label="Product photo"
      onClose={() => setZoomed(false)}
      onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-4xl overflow-x-hidden overflow-y-auto overscroll-contain rounded-card bg-white p-0 text-ink backdrop:bg-deep/85"
    >
      {image && (
        <>
          <div className="flex items-center justify-between gap-3 py-2 pr-2 pl-5">
            <p className="text-slate tabular-nums" aria-live="polite">
              Photo {index + 1} of {images.length}
            </p>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Zoom"
                aria-pressed={isZoomed}
                onClick={() => setZoomed((value) => !value)}
              >
                {isZoomed ? <ZoomOut aria-hidden /> : <ZoomIn aria-hidden />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close photo"
                onClick={() => dialogRef.current?.close()}
              >
                <X aria-hidden />
              </Button>
            </div>
          </div>
          {/* Zoomed, the photo is twice as wide and is moved by scrolling or swiping. */}
          <div
            tabIndex={0}
            aria-label={image.alt}
            role="img"
            className={cn("max-h-[68dvh] overflow-auto", isZoomed ? "cursor-zoom-out" : "cursor-zoom-in")}
            onClick={() => setZoomed((value) => !value)}
          >
            <WholePhoto
              key={image.src}
              image={image}
              sizes={isZoomed ? "1536px" : "(min-width: 930px) 896px, 100vw"}
              /* The photo uses the whole window, on the same pale ground at both sides. */
              className={cn("[&_img]:p-0", isZoomed ? "w-[200%]" : "max-h-[68dvh] w-full")}
            />
          </div>
          <div className="flex items-center gap-4 p-4">
            <p className="min-w-0 grow pl-1">{image.alt}</p>
            {images.length > 1 && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Previous photo"
                  onClick={() => move(-1)}
                >
                  <ChevronLeft aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Next photo"
                  onClick={() => move(1)}
                >
                  <ChevronRight aria-hidden />
                </Button>
              </>
            )}
          </div>
        </>
      )}
    </dialog>
  );
  return { open, viewer };
}

/** Says that a photo opens. Lies in its corner. */
export function EnlargeMark() {
  return (
    <span
      aria-hidden
      className="absolute right-2 bottom-2 grid size-11 place-items-center rounded-control bg-white text-blue transition-colors duration-150 group-hover/photo:bg-mist"
    >
      <Maximize2 className="size-5" />
    </span>
  );
}

/** Makes the photo it lies on open in full, with the other photos of the same item after it. */
export function EnlargePhoto({ images }: { images: CatalogImage[] }) {
  const { open, viewer } = usePhotoViewer(images);
  return (
    <>
      <button
        type="button"
        onClick={() => open(0)}
        aria-label={`View larger photo: ${images[0].alt}`}
        className="group/photo absolute inset-0 cursor-zoom-in -outline-offset-4"
      >
        <EnlargeMark />
      </button>
      {viewer}
    </>
  );
}
