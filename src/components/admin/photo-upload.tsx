"use client";

import Image from "next/image";
import { ImageUp, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";
import {
  usePhotoUpload,
  type PhotoKind,
  type UploadedPhoto,
  type UploadingPhoto,
} from "@/components/admin/use-photo-upload";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { IMAGE_TYPES } from "@/lib/admin/photo-rules";
import { cn } from "@/lib/utils";

interface PhotoUploadProps {
  /** Words on the button. */
  label: string;
  /** The best size, and the limits. */
  hint: string;
  /** How many more pictures fit. */
  room: number;
  kind?: PhotoKind;
  /** The form cannot be saved without a picture, and there is none. */
  isMissing?: boolean;
  onAdd: (photo: UploadedPhoto) => void;
  onBusyChange: (isBusy: boolean) => void;
}

/** The one place where new pictures enter the panel: a button, or drag and drop on a computer. */
export function PhotoUpload(props: PhotoUploadProps) {
  const { label, hint, room, kind = "photo", isMissing, onAdd, onBusyChange } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { uploading, problems, upload } = usePhotoUpload({ kind, onAdd, onBusyChange });
  const isBusy = uploading.length > 0;

  return (
    <div className="space-y-3">
      {uploading.length > 0 && (
        <ul className="space-y-2">
          {uploading.map((photo) => (
            <Progress key={photo.id} photo={photo} />
          ))}
        </ul>
      )}
      <Problems problems={problems} />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          upload([...event.dataTransfer.files], room);
        }}
        className={cn(
          "flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-control border border-dashed border-control bg-canvas px-4 py-3.5 transition-colors duration-150",
          isDragging && "border-blue bg-blue-soft",
          isMissing && "border-error bg-error-soft",
        )}
      >
        <PhotoInput
          inputRef={inputRef}
          kind={kind}
          isMultiple={room > 1}
          onChoose={(files) => upload(files, room)}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          isBusy={isBusy}
          aria-invalid={isMissing || undefined}
          onClick={() => inputRef.current?.click()}
          className="px-4"
        >
          {!isBusy && <ImageUp aria-hidden />}
          {isBusy ? "Adding..." : label}
        </Button>
        <p className="min-w-0 flex-1 basis-56 text-sm text-slate">
          <span className="max-lg:hidden">Or drag {room > 1 ? "photos" : "it"} here. </span>
          {hint}
        </p>
      </div>
    </div>
  );
}

interface ReplacePhotoProps {
  kind?: PhotoKind;
  /** Said to screen readers: "Replace photo 2". */
  name: string;
  onAdd: (photo: UploadedPhoto) => void;
  onBusyChange: (isBusy: boolean) => void;
}

/** Puts another picture in the place of this one. Everything written about it stays. */
export function ReplacePhoto({ kind = "photo", name, onAdd, onBusyChange }: ReplacePhotoProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploading, problems, upload } = usePhotoUpload({ kind, onAdd, onBusyChange });
  const [photo] = uploading;
  return (
    <>
      <PhotoInput
        inputRef={inputRef}
        kind={kind}
        name={name}
        onChoose={(files) => upload(files.slice(0, 1), 1)}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        isBusy={Boolean(photo)}
        aria-label={name}
        onClick={() => inputRef.current?.click()}
      >
        {!photo && <RefreshCw aria-hidden className="size-4!" />}
        {photo ? `Adding ${Math.round((photo.share ?? 0) * 100)}%` : "Replace"}
      </Button>
      {problems.length > 0 && (
        <div className="basis-full">
          <Problems problems={problems} />
        </div>
      )}
    </>
  );
}

interface PhotoInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  kind: PhotoKind;
  name?: string;
  isMultiple?: boolean;
  onChoose: (files: File[]) => void;
}

function PhotoInput({ inputRef, kind, name, isMultiple, onChoose }: PhotoInputProps) {
  return (
    <input
      ref={inputRef}
      type="file"
      multiple={isMultiple}
      accept={IMAGE_TYPES.join(",")}
      aria-label={name ? `${name}: choose a file` : kind === "logo" ? "Choose a logo" : "Choose photos"}
      className="sr-only"
      tabIndex={-1}
      onChange={(event) => {
        const files = [...(event.target.files ?? [])];
        // Emptied, so the same file can be chosen again after a problem.
        event.target.value = "";
        onChoose(files);
      }}
    />
  );
}

/** The photo at once, and how much of it has arrived. */
function Progress({ photo }: { photo: UploadingPhoto }) {
  const percent = Math.round((photo.share ?? 0) * 100);
  return (
    <li className="flex items-center gap-3 rounded-control border border-line p-2 pr-4">
      <Image
        unoptimized
        src={photo.preview}
        alt=""
        width={56}
        height={56}
        className="size-14 shrink-0 rounded-control bg-stage object-cover"
      />
      <div className="min-w-0 grow">
        <p className="truncate font-medium">{photo.name}</p>
        <div className="mt-1.5 flex items-center gap-3">
          <progress
            aria-label={`Adding ${photo.name}`}
            value={percent}
            max={100}
            className="h-1.5 min-w-0 grow appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-blue [&::-webkit-progress-bar]:bg-stage [&::-webkit-progress-value]:bg-blue [&::-webkit-progress-value]:transition-[width]"
          />
          <span className="figures w-24 text-right text-sm text-slate">
            {photo.share === null ? "Waiting" : percent < 100 ? `${percent}%` : "Almost done"}
          </span>
        </div>
      </div>
    </li>
  );
}

function Problems({ problems }: { problems: string[] }) {
  if (problems.length === 0) return null;
  return (
    <Alert variant="destructive" className="py-2.5">
      {problems.map((problem) => (
        <p key={problem}>{problem}</p>
      ))}
    </Alert>
  );
}
