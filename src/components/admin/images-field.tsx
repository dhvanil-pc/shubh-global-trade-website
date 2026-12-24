"use client";

import Image from "next/image";
import { ArrowUp, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { uploadImage } from "@/lib/admin/upload-action";
import type { CatalogImage } from "@/types/catalog";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 6;

interface ImagesFieldProps {
  value: CatalogImage[];
  /** Error text for the description of each photo, by position. */
  altErrors: (string | undefined)[];
  onChange: (images: CatalogImage[]) => void;
  onBusyChange: (isBusy: boolean) => void;
}

export function ImagesField({ value, altErrors, onChange, onBusyChange }: ImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    setProblem(null);
    if (file.size > MAX_BYTES) {
      setProblem("This photo is larger than 5 MB. Choose a smaller one.");
      return;
    }
    setIsUploading(true);
    onBusyChange(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const result = await uploadImage(formData);
      if (result.ok) onChange([...value, { src: result.data.src, alt: "", fit: "cover" }]);
      else setProblem(result.message);
    } catch {
      setProblem("The photo was not uploaded. Check your connection and try again.");
    } finally {
      setIsUploading(false);
      onBusyChange(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const update = (index: number, change: Partial<CatalogImage>) =>
    onChange(value.map((image, position) => (position === index ? { ...image, ...change } : image)));

  const moveUp = (index: number) => {
    const next = [...value];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {value.map((image, index) => (
            <li key={image.src} className="grid gap-4 py-4 sm:grid-cols-[7rem_1fr_auto]">
              <div className="relative h-20 w-28 overflow-hidden rounded-control border border-line bg-white">
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="112px"
                  className={image.fit === "contain" ? "object-contain p-1" : "object-cover"}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-[1fr_13rem]">
                <Field id={`image-alt-${index}`} label="What the photo shows" error={altErrors[index]}>
                  {(control) => (
                    <Input
                      {...control}
                      value={image.alt}
                      onChange={(event) => update(index, { alt: event.target.value })}
                    />
                  )}
                </Field>
                <Field id={`image-fit-${index}`} label="Photo fit">
                  {(control) => (
                    <NativeSelect
                      {...control}
                      value={image.fit}
                      onChange={(event) => update(index, { fit: event.target.value as CatalogImage["fit"] })}
                    >
                      <option value="cover">Fill the frame</option>
                      <option value="contain">Show it all</option>
                    </NativeSelect>
                  )}
                </Field>
              </div>
              <div className="flex gap-1 sm:pt-7">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={index === 0}
                  aria-label={`Move photo ${index + 1} up`}
                  onClick={() => moveUp(index)}
                >
                  <ArrowUp aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => onChange(value.filter((_, position) => position !== index))}
                >
                  <X aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {problem && <Alert variant="destructive">{problem}</Alert>}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        aria-label="Choose a photo"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => upload(event.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        disabled={isUploading || value.length >= MAX_IMAGES}
        onClick={() => inputRef.current?.click()}
      >
        <Upload aria-hidden />
        {isUploading ? "Uploading..." : "Upload photo"}
      </Button>
      <p className="text-sm text-slate">
        JPEG, PNG, WebP or AVIF, up to 5 MB each. The first photo is the main one.
      </p>
    </div>
  );
}
