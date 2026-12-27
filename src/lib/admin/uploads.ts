import "server-only";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { detectImageType, IMAGE_BUCKET } from "@/lib/admin/images";
import { MAX_IMAGE_BYTES } from "@/lib/admin/photo-rules";
import { failure, type ActionResult } from "@/lib/admin/result";

/** Room for the envelope around the photo. */
const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 100 * 1024;

export const isTooLarge = (request: Request) =>
  Number(request.headers.get("content-length") ?? 0) > MAX_REQUEST_BYTES;

/**
 * Only the panel itself may send something here. Server actions get this check from Next.js; an address of its
 * own has to do it.
 */
export function isFromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return Boolean(origin && host) && URL.canParse(origin!) && new URL(origin!).host === host;
}

/** Stores one photo and returns its public address. Type and size are checked here and again by the bucket. */
export async function storePhoto(
  client: SupabaseClient,
  file: unknown,
): Promise<ActionResult<{ src: string }>> {
  if (!(file instanceof File) || file.size === 0) return failure("Choose a photo to upload.");
  if (file.size > MAX_IMAGE_BYTES) return failure("This photo is larger than 5 MB. Choose a smaller one.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) return failure("This file cannot be used. Choose a JPEG or PNG photo.");

  const path = `uploads/${randomUUID()}.${type.extension}`;
  const { error } = await client.storage
    .from(IMAGE_BUCKET)
    .upload(path, bytes, { contentType: type.mime, cacheControl: "31536000" });
  if (error) {
    console.error(`[admin] Upload failed: ${error.message}`);
    return failure("The photo was not added. Wait a moment and try again.");
  }
  return { ok: true, data: { src: client.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl } };
}
