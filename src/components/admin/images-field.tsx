"use client";

import Image from "next/image";
import { Star, Trash2 } from "lucide-react";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { CatalogImage } from "@/types/catalog";

const MAX_IMAGES = 6;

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

  const update = (index: number, change: Partial<CatalogImage>) =>
    onChange(value.map((image, position) => (position === index ? { ...image, ...change } : image)));

  const makeMain = (index: number) =>
    onChange([value[index], ...value.filter((_, position) => position !== index)]);

  return (
    <div className="space-y-5">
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
                  hint="For example: RO system with two blue tanks"
                  error={altErrors[index]}
                >
                  {(control) => (
                    <Input
                      {...control}
                      value={image.alt}
                      onChange={(event) => update(index, { alt: event.target.value })}
                    />
                  )}
                </Field>
                <Field id={`image-fit-${index}`} label="How should it fit?">
                  {(control) => (
                    <NativeSelect
                      {...control}
                      value={image.fit}
                      onChange={(event) => update(index, { fit: event.target.value as CatalogImage["fit"] })}
                    >
                      <option value="cover">Fill the space (edges may be cut)</option>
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
                    onClick={() => onChange(value.filter((_, position) => position !== index))}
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
