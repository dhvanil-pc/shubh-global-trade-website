"use client";

import Image from "next/image";
import { CircleAlert } from "lucide-react";
import { PhotoUpload } from "@/components/admin/photo-upload";
import type { SizedImage } from "@/types/site";

interface SizedPhotoFieldProps {
  value: SizedImage | null;
  kind: "photo" | "logo";
  error?: string;
  onChange: (image: SizedImage) => void;
  onBusyChange: (isBusy: boolean) => void;
}

/** One picture, shown whole. A new one takes the place of the old one. */
export function SizedPhotoField({ value, kind, error, onChange, onBusyChange }: SizedPhotoFieldProps) {
  return (
    <div className="space-y-4">
      {value && (
        <Image
          src={value.src}
          alt={kind === "logo" ? "The logo now" : "The photo now"}
          width={value.width}
          height={value.height}
          sizes="320px"
          className={
            kind === "logo"
              ? "h-auto max-h-32 w-auto max-w-56 rounded-control border border-line bg-white p-4"
              : "h-auto max-h-72 w-auto max-w-full rounded-control"
          }
        />
      )}
      <PhotoUpload
        label={value ? `Choose another ${kind}` : `Add a ${kind}`}
        hint={
          kind === "logo"
            ? "JPEG or PNG. A white or clear background looks best."
            : "JPEG or PNG. A large photo is made smaller for you."
        }
        room={1}
        kind={kind}
        onAdd={(photo) => onChange({ ...photo, alt: kind === "logo" ? "" : (value?.alt ?? "") })}
        onBusyChange={onBusyChange}
      />
      {error && (
        <p className="flex items-start gap-1.5 text-sm font-medium text-error">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
