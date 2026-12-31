"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { pictureLine } from "@/lib/blog/text";
import type { UploadedPhoto } from "@/components/admin/use-photo-upload";

interface TextPhotoProps {
  /** Puts the line of the photo in the text, where the cursor was. */
  onPut: (line: string) => void;
  onBusyChange: (isBusy: boolean) => void;
}

/** A photo inside the text of a post: first what it shows, then the photo itself. */
export function TextPhoto({ onPut, onBusyChange }: TextPhotoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");

  function add(photo: UploadedPhoto) {
    onPut(pictureLine({ ...photo, alt }, caption));
    setAlt("");
    setCaption("");
    setIsOpen(false);
  }

  if (!isOpen)
    return (
      <Button type="button" variant="outline" size="sm" className="px-3" onClick={() => setIsOpen(true)}>
        <ImagePlus aria-hidden className="size-4!" />
        Photo
      </Button>
    );
  return (
    <div
      className="basis-full space-y-4 rounded-control border border-line bg-canvas p-3.5"
      // Enter in one of these boxes would save the whole post.
      onKeyDown={(event) =>
        event.key === "Enter" && event.target instanceof HTMLInputElement && event.preventDefault()
      }
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-navy">Photo in the text</p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close without a photo"
          onClick={() => setIsOpen(false)}
        >
          <X aria-hidden />
        </Button>
      </div>
      <Field id="text-photo-alt" label="What does this photo show?" isRequired>
        {(field) => (
          <Input
            {...field}
            placeholder="Example: A TDS meter in a glass of water"
            value={alt}
            maxLength={200}
            onChange={(event) => setAlt(event.target.value)}
          />
        )}
      </Field>
      <Field id="text-photo-caption" label="Words below the photo">
        {(field) => (
          <Input
            {...field}
            value={caption}
            maxLength={200}
            onChange={(event) => setCaption(event.target.value)}
          />
        )}
      </Field>
      {alt.trim() ? (
        <PhotoUpload
          label="Choose the photo"
          hint="It goes into the text where the cursor is. Up to 5 MB."
          room={1}
          onAdd={add}
          onBusyChange={onBusyChange}
        />
      ) : (
        <p className="text-slate">First write what the photo shows. Then you can choose it.</p>
      )}
    </div>
  );
}
