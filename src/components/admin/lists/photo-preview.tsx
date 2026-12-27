"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { SizedImage } from "@/types/site";

interface PhotoPreviewProps {
  photos: { id: string; name: string; image: SizedImage }[];
  /** The one to show. Null: closed. */
  openId: string | null;
  onOpen: (id: string | null) => void;
}

/** The whole photo in a window, with the ones before and after. The arrow keys work too. */
export function PhotoPreview({ photos, openId, onOpen }: PhotoPreviewProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const index = photos.findIndex(({ id }) => id === openId);
  const photo = photos[index];
  const isOpen = Boolean(photo);

  useEffect(() => {
    if (isOpen && !ref.current?.open) ref.current?.showModal();
  }, [isOpen]);

  const move = (step: number) => onOpen(photos[(index + step + photos.length) % photos.length].id);
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-label="Photo preview"
      onClose={() => onOpen(null)}
      onClick={(event) => event.target === event.currentTarget && close()}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
      className="m-auto max-h-[94dvh] w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-card bg-white p-0 shadow-raised backdrop:bg-deep/70"
    >
      {photo && (
        <>
          <div className="flex items-center gap-3 py-2 pr-2 pl-4">
            <p className="min-w-0 grow truncate font-semibold text-navy" aria-live="polite">
              {photo.name}
            </p>
            {photos.length > 1 && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Previous photo"
                  onClick={() => move(-1)}
                >
                  <ChevronLeft aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Next photo"
                  onClick={() => move(1)}
                >
                  <ChevronRight aria-hidden />
                </Button>
              </>
            )}
            <Button type="button" variant="ghost" size="icon" aria-label="Close preview" onClick={close}>
              <X aria-hidden />
            </Button>
          </div>
          <div className="relative h-[min(70dvh,40rem)] bg-deep">
            <Image
              key={photo.id}
              src={photo.image.src}
              alt={photo.image.alt}
              fill
              sizes="(min-width: 960px) 896px, 100vw"
              className="object-contain"
            />
          </div>
        </>
      )}
    </dialog>
  );
}
