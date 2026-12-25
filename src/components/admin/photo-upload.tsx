"use client";

import { ImagePlus } from "lucide-react";
import { useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { shrinkPhoto } from "@/lib/admin/shrink-photo";
import { uploadImage } from "@/lib/admin/upload-action";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;

export interface UploadedPhoto {
  src: string;
  width: number;
  height: number;
}

interface PhotoUploadProps {
  /** Words on the button. */
  label: string;
  hint: string;
  /** How many more pictures fit. */
  room: number;
  kind?: "photo" | "logo";
  onAdd: (photo: UploadedPhoto) => void;
  onBusyChange: (isBusy: boolean) => void;
}

/** The one place where pictures enter the panel: a button, or drag and drop on a computer. */
export function PhotoUpload({ label, hint, room, kind = "photo", onAdd, onBusyChange }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function upload(files: File[]) {
    if (files.length === 0 || isUploading) return;
    setProblem(files.length > room && room > 1 ? `Only ${room} more fit. The rest were not added.` : null);
    setIsUploading(true);
    onBusyChange(true);
    try {
      for (const original of files.slice(0, room)) {
        const { file, width, height } = await shrinkPhoto(original, kind);
        if (file.size > MAX_BYTES) {
          setProblem(`${original.name} is larger than 5 MB. Choose a smaller photo.`);
          continue;
        }
        const formData = new FormData();
        formData.set("file", file);
        const result = await uploadImage(formData);
        if (!result.ok) setProblem(result.message);
        else if (!width || !height)
          setProblem(`${original.name} could not be read. Try a JPEG or PNG photo.`);
        else onAdd({ src: result.data.src, width, height });
      }
    } catch {
      setProblem("The photo was not uploaded. Check your connection and try again.");
    } finally {
      setIsUploading(false);
      onBusyChange(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      {problem && <Alert variant="destructive">{problem}</Alert>}
      <input
        ref={inputRef}
        type="file"
        multiple={room > 1}
        accept="image/jpeg,image/png,image/webp,image/avif"
        aria-label={kind === "logo" ? "Choose a logo" : "Choose photos"}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => upload([...(event.target.files ?? [])])}
      />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          upload([...event.dataTransfer.files]);
        }}
        className={cn(
          "rounded-card border-2 border-dashed border-control p-5 text-center transition-colors duration-150 md:p-7",
          isDragging && "border-blue bg-mist",
        )}
      >
        <Button
          type="button"
          variant="outline"
          isBusy={isUploading}
          onClick={() => inputRef.current?.click()}
        >
          {!isUploading && <ImagePlus aria-hidden />}
          {isUploading ? "Adding..." : label}
        </Button>
        <p className="mt-3 text-slate">
          <span className="max-lg:hidden">Or drag it here. </span>
          {hint}
        </p>
      </div>
    </>
  );
}
