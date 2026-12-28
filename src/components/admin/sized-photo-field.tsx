"use client";

import Image from "next/image";
import { CircleAlert, Trash2 } from "lucide-react";
import { PhotoUpload, ReplacePhoto } from "@/components/admin/photo-upload";
import type { PhotoKind, UploadedPhoto } from "@/components/admin/use-photo-upload";
import { useRemoved } from "@/components/admin/use-removed";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SizedImage } from "@/types/site";

interface SizedPhotoFieldProps {
  value: SizedImage | null;
  kind: PhotoKind;
  error?: string;
  /** The best shape, for example "A wide photo fits best." */
  hint?: string;
  /** What the picture is called, when there is more than one on the page. */
  name?: string;
  /** Shows the picture on navy, for a logo with white letters. */
  isOnDark?: boolean;
  /** False for a picture that is always there, so it can only be replaced. */
  isRemovable?: boolean;
  /** Words on the button that takes the picture out. */
  removeLabel?: string;
  onChange: (image: SizedImage | null) => void;
  onBusyChange: (isBusy: boolean) => void;
}

const HINTS: Record<PhotoKind, string> = {
  photo: "JPEG, PNG or WebP, up to 5 MB. Best at 1200 pixels wide or more.",
  logo: "PNG with a clear background is best. JPEG and WebP work too. Up to 5 MB.",
};

/** One picture, shown whole, with Replace and Remove. Nothing changes on the website before saving. */
export function SizedPhotoField(props: SizedPhotoFieldProps) {
  const { value, kind, error, hint = HINTS[kind], removeLabel = "Remove", onChange, onBusyChange } = props;
  const { name = kind, isOnDark, isRemovable = true } = props;
  const [removed, setRemoved] = useRemoved<SizedImage>();

  function add(photo: UploadedPhoto) {
    onChange({ ...photo, alt: kind === "logo" ? "" : ((value ?? removed)?.alt ?? "") });
    setRemoved(null);
  }

  return (
    <div className="space-y-3">
      {value ? (
        <div className="flex flex-wrap items-center gap-4">
          <div
            className={cn(
              "grid w-52 max-w-full shrink-0 place-items-center overflow-hidden rounded-control border border-line",
              kind === "logo" ? "h-32 bg-white p-4" : "h-40 bg-canvas",
              isOnDark && "bg-navy",
            )}
          >
            <Image
              src={value.src}
              alt={kind === "logo" ? "The logo now" : "The photo now"}
              width={value.width}
              height={value.height}
              sizes="208px"
              className={cn(
                "h-auto w-auto max-w-full object-contain",
                kind === "logo" ? "max-h-24" : "max-h-40",
              )}
            />
          </div>
          <div className="flex min-w-0 flex-1 basis-44 flex-wrap gap-2">
            <ReplacePhoto kind={kind} name={`Replace ${name}`} onAdd={add} onBusyChange={onBusyChange} />
            {isRemovable && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-error hover:text-error"
                onClick={() => {
                  setRemoved(value);
                  onChange(null);
                }}
              >
                <Trash2 aria-hidden className="size-4!" />
                {removeLabel}
              </Button>
            )}
            <p className="basis-full text-sm text-slate">{hint}</p>
          </div>
        </div>
      ) : (
        <PhotoUpload
          label={`Add a ${name}`}
          hint={hint}
          room={1}
          kind={kind}
          isMissing={Boolean(error)}
          onAdd={add}
          onBusyChange={onBusyChange}
        />
      )}
      {!value && removed && (
        <p
          role="status"
          className="flex items-center justify-between gap-3 rounded-control bg-mist py-0.5 pr-1 pl-3.5"
        >
          {kind === "logo" ? "Logo" : "Photo"} removed. Nothing changes until you save.
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange(removed);
              setRemoved(null);
            }}
          >
            Undo
          </Button>
        </p>
      )}
      {error && (
        <p className="flex items-start gap-1.5 text-sm font-medium text-error">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
