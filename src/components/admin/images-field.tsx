"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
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
  onChange: (images: CatalogImage[]) => void;
  /** Adds to whatever the list holds by then, because uploads take a moment. */
  onAdd: (image: CatalogImage) => void;
  onBusyChange: (isBusy: boolean) => void;
}

export function ImagesField({ value, altErrors, onChange, onAdd, onBusyChange }: ImagesFieldProps) {
  const room = MAX_IMAGES - value.length;
  /** The photo that was taken out last, so that a slip of the finger can be put right. */
  const [removed, setRemoved] = useState<{ image: CatalogImage; index: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  /** Saving deletes the file, so from then on it cannot come back. */
  useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!removed || !form) return;
    const forget = () => setRemoved(null);
    form.addEventListener("submit", forget);
    return () => form.removeEventListener("submit", forget);
  }, [removed]);

  const update = (index: number, change: Partial<CatalogImage>) =>
    onChange(value.map((image, position) => (position === index ? { ...image, ...change } : image)));

  const makeMain = (index: number) =>
    onChange([value[index], ...value.filter((_, position) => position !== index)]);

  return (
    <div ref={rootRef} className="space-y-5">
      {value.length > 0 && (
        <ul className="space-y-5">
          {value.map((image, index) => (
            <li
              key={image.src}
              className="grid gap-4 border-b border-line pb-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
            >
              <div>
                <div className="relative aspect-[3/2] overflow-hidden rounded-control bg-stage">
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 176px, 90vw"
                    className={image.fit === "contain" ? "on-stage object-contain p-1" : "object-cover"}
                  />
                </div>
                {index === 0 && (
                  <p className="mt-2 flex items-center gap-2 font-semibold text-blue">
                    <Star aria-hidden className="size-5 fill-current" />
                    Main photo
                  </p>
                )}
              </div>
              <div className="min-w-0 space-y-4">
                <Field
                  id={`image-alt-${index}`}
                  label="What does this photo show?"
                  hint="For people who cannot see the photo, and for Google. Example: RO system with two blue tanks"
                  error={altErrors[index]}
                >
                  {(control) => (
                    <Textarea
                      {...control}
                      rows={2}
                      className="min-h-20"
                      value={image.alt}
                      onChange={(event) => update(index, { alt: event.target.value.replaceAll("\n", " ") })}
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
                      <option value="cover">Fill the space (edges may be cut)</option>
                      <option value="left">Fill the space, keep the left side</option>
                      <option value="right">Fill the space, keep the right side</option>
                      <option value="contain">Show the whole photo</option>
                    </NativeSelect>
                  )}
                </Field>
                <div className="flex flex-wrap gap-2">
                  {index > 0 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => makeMain(index)}>
                      <Star aria-hidden />
                      Make main photo
                    </Button>
                  )}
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
                    <Trash2 aria-hidden />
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
          className="flex items-center justify-between gap-3 rounded-control bg-mist py-1 pr-1 pl-4"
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
          label={value.length === 0 ? "Add a photo" : "Add another photo"}
          hint={`Up to ${MAX_IMAGES} photos, JPEG or PNG. Large photos are made smaller for you.`}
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
