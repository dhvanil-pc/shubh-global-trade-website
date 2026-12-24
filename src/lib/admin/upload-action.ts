"use server";

import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/auth/require-admin";
import { detectImageType, IMAGE_BUCKET, MAX_IMAGE_BYTES } from "@/lib/admin/images";
import { failure, type ActionResult } from "@/lib/admin/result";

/** Stores one photo and returns its public address. Type and size are checked here and again by the bucket. */
export async function uploadImage(formData: FormData): Promise<ActionResult<{ src: string }>> {
  const { client } = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return failure("Choose a photo to upload.");
  if (file.size > MAX_IMAGE_BYTES) return failure("This photo is larger than 5 MB. Choose a smaller one.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) return failure("Use a JPEG, PNG, WebP or AVIF photo.");

  const path = `uploads/${randomUUID()}.${type.extension}`;
  const { error } = await client.storage
    .from(IMAGE_BUCKET)
    .upload(path, bytes, { contentType: type.mime, cacheControl: "31536000" });
  if (error) {
    console.error(`[admin] Upload failed: ${error.message}`);
    return failure(
      "The photo was not uploaded. Check that step 2 of the database setup was run, then try again.",
    );
  }
  return { ok: true, data: { src: client.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl } };
}
