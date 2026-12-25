"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { SHOWCASE_PHOTOS } from "@/lib/site/projects";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/site";

/** What a visitor sees of a project. */
export type ProjectPhoto = Pick<Project, "id" | "headline" | "title" | "image" | "focus">;

interface PhotoGalleryProps {
  photos: ProjectPhoto[];
  /**
   * "showcase" is the homepage arrangement, for three photos or more; "rows" lines photos up at one height in their true shapes.
   * On phones both are two columns of photos in one shape, which keeps the page short and calm.
   */
  layout: "showcase" | "rows";
  /** Load these photos first. For the first gallery on a page only. */
  preload?: boolean;
}

const captionOf = (photo: ProjectPhoto) => `${photo.headline}: ${photo.title}`;

export function PhotoGallery({ photos, layout, preload }: PhotoGalleryProps) {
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
    <PhotoTile key={item.id} photo={item} preload={preload} onOpen={() => open(index)} {...options} />
  );

  return (
    <>
      {layout === "showcase" ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-x-3 gap-y-5 sm:max-md:grid-cols-3 md:grid-cols-1 md:gap-x-6 md:gap-y-8 xl:gap-y-12">
          <ul className="max-md:contents md:grid md:grid-cols-[2.02fr_1fr] md:grid-rows-[auto_auto] md:gap-x-6 md:gap-y-8">
            {tile(photos[0], 0, {
              frame: "aspect-[4/5] md:aspect-auto md:h-full",
              wrapper: PAIR,
              sizes: "(min-width: 1280px) 860px, (min-width: 768px) 66vw, 48vw",
            })}
            {tile(photos[1], 1, {
              frame: "aspect-[4/5] md:aspect-[5/6]",
              wrapper: PAIR,
              sizes: "(min-width: 1280px) 420px, (min-width: 768px) 33vw, 48vw",
            })}
          </ul>
          <ul className="max-md:contents md:grid md:grid-cols-3 md:gap-x-6 md:gap-y-8 lg:grid-cols-5">
            {photos.slice(2, SHOWCASE_PHOTOS).map((item, index) =>
              tile(item, index + 2, {
                frame: "aspect-[4/5] md:aspect-[5/8]",
                wrapper: "max-md:last:odd:hidden md:max-lg:nth-[n+4]:hidden",
                sizes: "(min-width: 1280px) 245px, (min-width: 1024px) 19vw, (min-width: 768px) 31vw, 48vw",
              }),
            )}
          </ul>
        </div>
      ) : (
        <JustifiedRows photos={photos} tile={tile} />
      )}

      <dialog
        ref={dialogRef}
        aria-label="Project photo"
        onClose={() => setCurrent(null)}
        onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
        className="m-auto max-h-[94dvh] w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-card bg-white p-0 shadow-raised outline-none backdrop:bg-deep/85"
      >
        {photo && (
          <div className="flex max-h-[94dvh] flex-col">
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
              <div className="grow pl-1">
                <Caption photo={photo} />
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

/** The two large photos share one height, however many lines their captions take. */
const PAIR = "md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-0";

interface TileOptions {
  /** Shape of the photo frame. */
  frame: string;
  wrapper?: string;
  style?: React.CSSProperties;
  sizes: string;
}

type RenderTile = (photo: ProjectPhoto, index: number, options: TileOptions) => React.ReactNode;

const ratioOf = ({ image }: ProjectPhoto) => image.width / image.height;
/** More than this in one row would make the photos too small to see. */
const PHOTOS_PER_ROW = 4;
/** The total width of a full row, for photos of height 1. A row with less gets an empty space at its end. */
const FULL_ROW = 2.2;

/** Each photo's width follows its own shape, so a row shares one height and nothing is cropped away. */
function JustifiedRows({ photos, tile }: { photos: ProjectPhoto[]; tile: RenderTile }) {
  const rows: { photo: ProjectPhoto; index: number }[][] = [];
  photos.forEach((photo, index) => {
    if (index % PHOTOS_PER_ROW === 0) rows.push([]);
    rows.at(-1)?.push({ photo, index });
  });
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] items-start gap-x-3 gap-y-5 md:block md:space-y-8">
      {rows.map((row) => {
        const empty = FULL_ROW - row.reduce((sum, { photo }) => sum + ratioOf(photo), 0);
        return (
          <ul key={row[0].photo.id} className="max-md:contents md:flex md:items-start md:gap-x-6">
            {row.map(({ photo, index }) => {
              const ratio = ratioOf(photo);
              return tile(photo, index, {
                /* Two photos side by side on a phone share one shape, so their captions line up. */
                frame: ratio > 1 ? "aspect-[3/2] md:aspect-(--ratio)" : "aspect-[4/5] md:aspect-(--ratio)",
                wrapper: cn("md:min-w-0 md:grow-(--ratio) md:basis-0", ratio > 1 && "max-md:col-span-full"),
                style: { "--ratio": ratio } as React.CSSProperties,
                sizes: ratio > 1 ? "(min-width: 768px) 65vw, 100vw" : "(min-width: 768px) 30vw, 50vw",
              });
            })}
            {empty > 0.2 && <li aria-hidden className="max-md:hidden" style={{ flex: `${empty} 1 0%` }} />}
          </ul>
        );
      })}
    </div>
  );
}

interface PhotoTileProps extends TileOptions {
  photo: ProjectPhoto;
  preload?: boolean;
  onOpen: () => void;
}

function PhotoTile({ photo, frame, wrapper, style, sizes, preload, onOpen }: PhotoTileProps) {
  return (
    <li data-reveal="" className={cn("flex flex-col", wrapper)} style={style}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View larger photo: ${captionOf(photo)}`}
        className={cn("photo-zoom relative block w-full overflow-hidden rounded-control bg-stage", frame)}
      >
        <Image
          src={photo.image.src}
          alt={photo.image.alt}
          fill
          preload={preload}
          sizes={sizes}
          className="object-cover"
          style={{ objectPosition: photo.focus }}
        />
      </button>
      <div className="mt-2 md:mt-3">
        <Caption photo={photo} />
      </div>
    </li>
  );
}

function Caption({ photo }: { photo: ProjectPhoto }) {
  return (
    <p className="leading-snug">
      <span className="figures block text-h3 leading-tight text-navy">{photo.headline}</span>
      <span className="text-slate max-md:text-[0.9375rem]">{photo.title}</span>
    </p>
  );
}
