"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { SHOWCASE_PHOTOS } from "@/lib/site/projects";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/site";

/** What a visitor sees of a project. */
export type ProjectPhoto = Pick<Project, "id" | "headline" | "title" | "image" | "focus"> & {
  /** The product of the same kind, linked under the caption where given. */
  product?: { name: string; href: string };
};

interface PhotoGalleryProps {
  photos: ProjectPhoto[];
  /**
   * "showcase" is the even grid of the homepage, for three photos or more; "grid" is the same shape for any
   * number, four to a row on computers. Phones show two columns, which keeps the page short and calm.
   */
  layout: "showcase" | "grid";
  /** The first row is loaded early. For the first gallery on a page only. */
  preload?: boolean;
  /** White captions, for a navy ground. The large view stays white. */
  isOnNavy?: boolean;
}

const captionOf = (photo: ProjectPhoto) => `${photo.headline}: ${photo.title}`;

export function PhotoGallery({ photos, layout, preload, isOnNavy }: PhotoGalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const photo = current === null ? null : photos[current];

  function open(index: number) {
    // Draw the photo first, so the dialog opens with its close button focused.
    flushSync(() => setCurrent(index));
    dialogRef.current?.showModal();
  }

  function move(step: number) {
    setCurrent((index) => (index === null ? null : (index + step + photos.length) % photos.length));
  }

  const tile: RenderTile = (item, index, options) => (
    <PhotoTile
      key={item.id}
      photo={item}
      preload={preload && index < 2}
      onOpen={() => open(index)}
      {...options}
      wrapper={cn(options.wrapper, isOnNavy && "on-navy")}
    />
  );

  return (
    <>
      {layout === "showcase" ? (
        <Showcase photos={photos.slice(0, SHOWCASE_PHOTOS)} tile={tile} />
      ) : (
        <EvenGrid photos={photos} tile={tile} />
      )}

      <dialog
        ref={dialogRef}
        aria-label="Photo of our work"
        onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
        className="m-auto max-h-[94dvh] w-[calc(100%-2rem)] max-w-5xl overflow-x-hidden overflow-y-auto overscroll-contain rounded-card bg-white p-0 shadow-raised outline-none backdrop:bg-deep/85"
      >
        {photo && (
          /* On a very low screen (400% zoom) the photo keeps its size and the window scrolls. */
          <div className="flex flex-col [@media(min-height:320px)]:max-h-[94dvh]">
            <div className="flex items-center justify-between gap-3 py-2 pr-2 pl-5">
              <p className="text-slate tabular-nums" aria-live="polite">
                Photo {(current ?? 0) + 1} of {photos.length}
              </p>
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
            <div className="flex min-h-0 justify-center bg-deep">
              <Image
                key={photo.id}
                src={photo.image.src}
                alt={photo.image.alt}
                width={photo.image.width}
                height={photo.image.height}
                sizes={`(min-width: ${photo.image.width}px) ${photo.image.width}px, 100vw`}
                className="h-auto w-full object-contain"
                style={{ maxWidth: `min(${photo.image.width}px, ${70 * ratioOf(photo)}dvh)` }}
              />
            </div>
            <div className="flex items-center gap-4 p-4">
              <div className="min-w-0 grow pl-1">
                <Caption photo={photo} />
                {photo.product && <ProductLink product={photo.product} />}
              </div>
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
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

interface TileOptions {
  /** Shape of the photo frame. */
  frame: string;
  wrapper?: string;
  sizes: string;
}

type RenderTile = (photo: ProjectPhoto, index: number, options: TileOptions) => React.ReactNode;

const ratioOf = ({ image }: ProjectPhoto) => image.width / image.height;
/**
 * One grid of photos in one shape. With an odd number the first photo is wider, which fills the last row:
 * seven photos are two rows of four. Phones show two columns and leave a lone last photo out.
 */
function Showcase({ photos, tile }: { photos: ProjectPhoto[]; tile: RenderTile }) {
  const count = photos.length;
  const isWide = count % 2 === 1;
  const isFour = count === 3 || count === 4 || count === 7;
  return (
    <ul
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-x-3 gap-y-5 sm:max-md:grid-cols-3 md:grid-cols-3 md:gap-x-5 md:gap-y-8 xl:gap-x-6",
        isFour && "lg:grid-cols-4",
      )}
    >
      {photos.map((photo, index) => {
        const isFirst = isWide && index === 0;
        return tile(photo, index, {
          frame: cn(
            "aspect-[4/5]",
            isFirst && (count === 7 ? "md:max-lg:aspect-[2/1]" : "md:max-lg:aspect-[8/5]"),
            isFirst && "lg:aspect-auto lg:grow",
          ),
          wrapper: cn(
            "max-md:last:odd:hidden md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-0",
            isFirst && (count === 7 ? "md:max-lg:col-span-3 lg:col-span-2" : "md:col-span-2"),
          ),
          sizes: isFirst
            ? "(min-width: 1280px) 640px, (min-width: 768px) 95vw, 48vw"
            : "(min-width: 1280px) 310px, (min-width: 1024px) 24vw, (min-width: 768px) 31vw, 48vw",
        });
      })}
    </ul>
  );
}

/**
 * Every photo in one shape and width, so columns line up from group to group. Two wide photos on their own
 * take two columns each: that fills the row and keeps the sides of the picture. Four stand in one row on a
 * tablet too, where three would leave the last one alone.
 */
function EvenGrid({ photos, tile }: { photos: ProjectPhoto[]; tile: RenderTile }) {
  const isWidePair = photos.length === 2 && photos.every((photo) => ratioOf(photo) > 1);
  const isInFours = photos.length % 4 === 0;
  return (
    <ul
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] items-start gap-x-3 gap-y-5 md:gap-x-5 md:gap-y-8 xl:gap-x-6",
        isWidePair ? "md:grid-cols-2" : isInFours ? "md:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-4",
      )}
    >
      {photos.map((photo, index) =>
        tile(photo, index, {
          frame: cn("aspect-[4/5]", isWidePair && "md:aspect-[8/5]"),
          sizes: isWidePair
            ? "(min-width: 1280px) 640px, 48vw"
            : `(min-width: 1280px) 310px, (min-width: 1024px) 24vw, (min-width: 768px) ${isInFours ? 23 : 31}vw, 48vw`,
        }),
      )}
    </ul>
  );
}

interface PhotoTileProps extends TileOptions {
  photo: ProjectPhoto;
  preload?: boolean;
  onOpen: () => void;
}

function PhotoTile({ photo, frame, wrapper, sizes, preload, onOpen }: PhotoTileProps) {
  return (
    <li data-reveal="" className={cn("flex flex-col", wrapper)}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View larger photo: ${captionOf(photo)}`}
        className={cn(
          "photo-zoom group/photo relative block w-full overflow-hidden rounded-control bg-stage",
          frame,
        )}
      >
        <Image
          src={photo.image.src}
          alt={photo.image.alt}
          fill
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          sizes={sizes}
          className="object-cover"
          style={{ objectPosition: photo.focus }}
        />
        {/* Says the photo opens. Always there on touch screens, on pointing or focus elsewhere. */}
        <span
          aria-hidden
          className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-control bg-white text-blue transition-opacity duration-200 pointer-fine:opacity-0 pointer-fine:group-hover/photo:opacity-100 pointer-fine:group-focus-visible/photo:opacity-100"
        >
          <Maximize2 className="size-4" />
        </span>
      </button>
      <div className="mt-2 md:mt-3">
        <Caption photo={photo} />
        {/* Phones keep two short lines; the link is also in the large view. */}
        {photo.product && <ProductLink product={photo.product} className="max-md:hidden" />}
      </div>
    </li>
  );
}

function Caption({ photo }: { photo: ProjectPhoto }) {
  return (
    <p className="leading-snug">
      <span className="figures block text-card leading-tight font-semibold text-navy in-[.on-navy]:text-white max-md:text-[min(1.1875rem,7vw)]">
        {photo.headline}
      </span>
      <span className="mt-0.5 block text-ink in-[.on-navy]:text-sky max-md:text-[0.9375rem]">
        {photo.title}
      </span>
    </p>
  );
}

function ProductLink({
  product,
  className,
}: {
  product: NonNullable<ProjectPhoto["product"]>;
  className?: string;
}) {
  return (
    <Link
      prefetch
      href={product.href}
      className={cn("text-link inline-flex min-h-11 items-center text-[0.9375rem] lg:min-h-9", className)}
    >
      {product.name}
    </Link>
  );
}
