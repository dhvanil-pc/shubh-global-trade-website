"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, GripVertical, Star, Trash2 } from "lucide-react";
import { useRef } from "react";
import { PhotoUpload, ReplacePhoto } from "@/components/admin/photo-upload";
import { useDragOrder } from "@/components/admin/use-drag-order";
import { useRemoved } from "@/components/admin/use-removed";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

const MAX_IMAGES = 6;

/** What each answer to "How should it fit?" means for the photo. */
const FITS: Record<string, Pick<CatalogImage, "fit" | "focus">> = {
  cover: { fit: "cover", focus: undefined },
  left: { fit: "cover", focus: "left" },
  right: { fit: "cover", focus: "right" },
  contain: { fit: "contain", focus: undefined },
};

interface ImagesFieldProps {
  value: CatalogImage[];
  /** Error text for the description of each photo, by position. */
  altErrors: (string | undefined)[];
  /** Where the last photo is used, when that is somewhere else than the others. */
  lastPlace?: string;
  onChange: (images: CatalogImage[]) => void;
  /** Adds to whatever the list holds by then, because uploads take a moment. */
  onAdd: (image: CatalogImage) => void;
  onBusyChange: (isBusy: boolean) => void;
}

/** The photos of an item, the main one first. They are dragged by the handle or moved with the arrows. */
export function ImagesField(props: ImagesFieldProps) {
  const { value, altErrors, lastPlace, onChange, onAdd, onBusyChange } = props;
  const room = MAX_IMAGES - value.length;
  const [removed, setRemoved] = useRemoved<{ image: CatalogImage; index: number }>();
  const listRef = useRef<HTMLUListElement>(null);

  const update = (index: number, change: Partial<CatalogImage>) =>
    onChange(value.map((image, position) => (position === index ? { ...image, ...change } : image)));

  function place(from: number, to: number) {
    const next = [...value];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }
  const { draggedId, handleProps } = useDragOrder({
    listRef,
    isGrid: false,
    order: value.map(({ src }) => ({ id: src })),
    onMove: place,
  });

  const placeOf = (index: number) =>
    index === 0 ? "Main photo" : lastPlace && index === value.length - 1 ? lastPlace : null;

  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <ul ref={listRef} className="divide-y divide-line rounded-control border border-line">
          {value.map((image, index) => (
            <li
              key={image.src}
              className={cn(
                "grid gap-x-4 gap-y-3 p-3 transition-colors duration-150 sm:grid-cols-[8.5rem_minmax(0,1fr)]",
                draggedId === image.src && "bg-blue-soft",
              )}
            >
              <div className="relative aspect-[3/2] self-start overflow-hidden rounded-control bg-stage max-sm:w-44">
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="176px"
                  className={image.fit === "contain" ? "on-stage object-contain p-1" : "object-cover"}
                />
                {placeOf(index) && (
                  <p className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-[4px] bg-white px-1.5 py-0.5 text-sm font-semibold text-blue">
                    {index === 0 && <Star aria-hidden className="size-3.5 fill-current" />}
                    {placeOf(index)}
                  </p>
                )}
              </div>
              <div className="min-w-0 space-y-2.5">
                <div className="grid items-start gap-x-3 gap-y-2.5 md:grid-cols-[minmax(0,1fr)_12rem]">
                  <Field
                    id={`image-alt-${index}`}
                    label="What does this photo show?"
                    error={altErrors[index]}
                    isRequired
                  >
                    {(control) => (
                      <Input
                        {...control}
                        placeholder="Example: RO system with two blue tanks"
                        value={image.alt}
                        onChange={(event) => update(index, { alt: event.target.value })}
                      />
                    )}
                  </Field>
                  <Field id={`image-fit-${index}`} label="How should it fit?">
                    {(control) => (
                      <NativeSelect
                        {...control}
                        value={image.focus ?? image.fit}
                        onChange={(event) => update(index, FITS[event.target.value])}
                      >
                        <option value="cover">Fill the space</option>
                        <option value="left">Fill, keep left side</option>
                        <option value="right">Fill, keep right side</option>
                        <option value="contain">Show whole photo</option>
                      </NativeSelect>
                    )}
                  </Field>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {value.length > 1 && (
                    <>
                      <span
                        {...handleProps(image.src)}
                        aria-hidden
                        title="Drag to move"
                        className="grid size-10 cursor-grab touch-none place-items-center rounded-control text-control select-none hover:bg-mist hover:text-blue active:cursor-grabbing max-lg:hidden"
                      >
                        <GripVertical className="size-5" />
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={index === 0}
                        aria-label={`Move photo ${index + 1} up`}
                        onClick={() => place(index, index - 1)}
                      >
                        <ArrowUp aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={index === value.length - 1}
                        aria-label={`Move photo ${index + 1} down`}
                        onClick={() => place(index, index + 1)}
                      >
                        <ArrowDown aria-hidden />
                      </Button>
                    </>
                  )}
                  {index > 0 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => place(index, 0)}>
                      <Star aria-hidden className="size-4!" />
                      Make main
                    </Button>
                  )}
                  <ReplacePhoto
                    name={`Replace photo ${index + 1}`}
                    onAdd={({ src }) => update(index, { src })}
                    onBusyChange={onBusyChange}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-error hover:text-error"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => {
                      onChange(value.filter((_, position) => position !== index));
                      setRemoved({ image, index });
                    }}
                  >
                    <Trash2 aria-hidden className="size-4!" />
                    Remove
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {removed && room > 0 && (
        <p
          role="status"
          className="flex items-center justify-between gap-3 rounded-control bg-mist py-0.5 pr-1 pl-3.5"
        >
          Photo removed. It leaves the website when you save.
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange(value.toSpliced(removed.index, 0, removed.image));
              setRemoved(null);
            }}
          >
            Undo
          </Button>
        </p>
      )}
      {room > 0 ? (
        <PhotoUpload
          label={value.length === 0 ? "Add photos" : "Add more photos"}
          hint={`Up to ${MAX_IMAGES} photos: JPEG, PNG or WebP, 5 MB each. Best at 1200 pixels wide or more.`}
          room={room}
          onAdd={({ src }) => onAdd({ src, alt: "", fit: "cover" })}
          onBusyChange={onBusyChange}
        />
      ) : (
        <p className="text-slate">
          You have {MAX_IMAGES} photos, which is the most. Remove one to add another.
        </p>
      )}
    </div>
  );
}
