"use client";

import { useEffect, useRef, useState } from "react";
import { trackUpload } from "@/lib/admin/pending-uploads";
import { IMAGE_FORMATS, IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/admin/photo-rules";
import { sendPhoto } from "@/lib/admin/send-photo";
import { shrinkPhoto } from "@/lib/admin/shrink-photo";

export type PhotoKind = "photo" | "logo";

export interface UploadedPhoto {
  src: string;
  width: number;
  height: number;
}

export interface UploadingPhoto {
  id: number;
  name: string;
  /** The file itself, shown at once. */
  preview: string;
  /** From 0 to 1. Null while it waits for the one before it. */
  share: number | null;
}

interface PhotoUploadOptions {
  kind: PhotoKind;
  onAdd: (photo: UploadedPhoto) => void;
  onBusyChange: (isBusy: boolean) => void;
}

/** Prepares photos in the browser (smaller, WebP), sends them one after another and says how far it is. */
export function usePhotoUpload({ kind, onAdd, onBusyChange }: PhotoUploadOptions) {
  const [uploading, setUploading] = useState<UploadingPhoto[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const nextId = useRef(0);
  /** Photos can be added one after another, and each lands in the form as it is by then. */
  const latest = useRef({ onAdd, onBusyChange });
  useEffect(() => {
    latest.current = { onAdd, onBusyChange };
  });

  /** The picture that should be replaced was removed in the meantime, so the new one is not wanted either. */
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
    };
  }, []);

  async function send(file: File, id: number): Promise<string | null> {
    const prepared = await shrinkPhoto(file, kind);
    if (prepared.file.size > MAX_IMAGE_BYTES)
      return `${file.name} is larger than 5 MB. Choose a smaller photo.`;
    const result = await sendPhoto(prepared.file, (share) =>
      setUploading((all) => all.map((entry) => (entry.id === id ? { ...entry, share } : entry))),
    );
    if (!result.ok) return result.message;
    trackUpload(result.data.src);
    if (isGone.current) return null;
    if (!prepared.width || !prepared.height)
      return `${file.name} could not be read. Try a JPEG or PNG photo.`;
    latest.current.onAdd({ src: result.data.src, width: prepared.width, height: prepared.height });
    return null;
  }

  async function upload(files: File[], room: number) {
    if (files.length === 0 || uploading.length > 0) return;
    const found: string[] = [];
    if (files.length > room)
      found.push(`Only ${room} more ${room === 1 ? "fits" : "fit"}. The rest were not added.`);
    const good = files.slice(0, room).filter((file) => {
      const isPhoto = IMAGE_TYPES.includes(file.type);
      if (!isPhoto) found.push(`${file.name} cannot be used. Choose a ${IMAGE_FORMATS} photo.`);
      return isPhoto;
    });
    setProblems(found);
    if (good.length === 0) return;

    const entries = good.map((file) => ({
      id: nextId.current++,
      name: file.name,
      preview: URL.createObjectURL(file),
      share: null,
    }));
    setUploading(entries);
    latest.current.onBusyChange(true);
    for (const [place, file] of good.entries()) {
      const { id, preview } = entries[place];
      setUploading((all) => all.map((entry) => (entry.id === id ? { ...entry, share: 0 } : entry)));
      const problem = await send(file, id);
      if (problem) setProblems((all) => [...all, problem]);
      setUploading((all) => all.filter((entry) => entry.id !== id));
      URL.revokeObjectURL(preview);
    }
    latest.current.onBusyChange(false);
  }

  return { uploading, problems, upload };
}
