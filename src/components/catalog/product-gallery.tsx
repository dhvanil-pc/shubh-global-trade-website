"use client";

import { useState } from "react";
import { EnlargeMark, usePhotoViewer, WholePhoto } from "@/components/catalog/photo-viewer";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

/** One large photo with small ones under it. Pressing the large one shows it full size, with zoom. */
export function ProductGallery({ images }: { images: CatalogImage[] }) {
  const [current, setCurrent] = useState(0);
  const { open, viewer } = usePhotoViewer(images);
  const image = images[current] ?? images[0];

  return (
    <>
      <figure>
        <button
          type="button"
          onClick={() => open(current)}
          aria-label={`View larger photo: ${image.alt}`}
          className="photo-zoom group/photo relative block w-full overflow-hidden rounded-card"
        >
          <WholePhoto image={image} decorative={false} sizes="(min-width: 1024px) 46vw, 92vw" />
          <EnlargeMark />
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
                  "block w-full overflow-hidden rounded-control border-2 transition-[border-color,opacity] duration-150",
                  index === current ? "border-blue" : "border-line opacity-70 hover:opacity-100",
                )}
              >
                <WholePhoto image={item} sizes="(min-width: 640px) 128px, 20vw" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {viewer}
    </>
  );
}
