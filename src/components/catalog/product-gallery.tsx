"use client";

import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

/** The whole photo, never cropped. A cut-out keeps the pale stage behind it. */
function Whole({
  image,
  sizes,
  className,
  decorative = true,
}: {
  image: CatalogImage;
  sizes: string;
  className?: string;
  decorative?: boolean;
}) {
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

/** One large photo with small ones under it. Pressing the large one shows it full size, with zoom. */
export function ProductGallery({ images }: { images: CatalogImage[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [isZoomed, setZoomed] = useState(false);
  const image = images[current] ?? images[0];
  const move = (step: number) => {
    setZoomed(false);
    setCurrent((index) => (index + step + images.length) % images.length);
  };

  return (
    <>
      <figure>
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          aria-label={`View larger photo: ${image.alt}`}
          className="photo-zoom relative block w-full overflow-hidden rounded-card"
        >
          <Whole image={image} decorative={false} sizes="(min-width: 1024px) 46vw, 92vw" />
          <span className="absolute right-2 bottom-2 grid size-11 place-items-center rounded-control bg-white text-navy">
            <ZoomIn aria-hidden className="size-5" />
          </span>
        </button>
        <figcaption className="mt-2 text-[0.9375rem] leading-snug text-slate">{image.alt}</figcaption>
      </figure>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {images.map((item, index) => (
            <li key={item.src}>
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show photo ${index + 1}: ${item.alt}`}
                aria-current={index === current}
                className={cn(
                  "block w-full overflow-hidden rounded-control border-2 transition-opacity",
                  index === current ? "border-blue" : "border-line opacity-70 hover:opacity-100",
                )}
              >
                <Whole image={item} sizes="128px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog
        ref={dialogRef}
        aria-label="Product photo"
        onClose={() => setZoomed(false)}
        onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-card bg-white p-0 backdrop:bg-deep/85"
      >
        <div className="flex items-center justify-between gap-3 py-2 pr-2 pl-5">
          <p className="text-slate tabular-nums" aria-live="polite">
            Photo {current + 1} of {images.length}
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
          className={cn("max-h-[65dvh] overflow-auto", isZoomed ? "cursor-zoom-out" : "cursor-zoom-in")}
          onClick={() => setZoomed((value) => !value)}
        >
          <Whole
            key={image.src}
            image={image}
            sizes={isZoomed ? "1536px" : "(min-width: 800px) 768px, 100vw"}
            className={isZoomed ? "w-[200%]" : "max-h-[65dvh]"}
          />
        </div>
        <div className="flex items-center gap-4 p-4">
          <p className="grow pl-1">{image.alt}</p>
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
      </dialog>
    </>
  );
}
