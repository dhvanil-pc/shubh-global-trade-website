import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CatalogImage } from "@/types/catalog";

export const IMAGE_BUCKET = "catalog";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const ascii = (bytes: Uint8Array, start: number, end: number) =>
  String.fromCharCode(...bytes.subarray(start, end));

/** Looks at the file's own bytes, because names and declared types can be wrong or faked. */
export function detectImageType(bytes: Uint8Array): { mime: string; extension: string } | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return { mime: "image/jpeg", extension: "jpg" };
  if (bytes[0] === 0x89 && ascii(bytes, 1, 4) === "PNG") return { mime: "image/png", extension: "png" };
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP")
    return { mime: "image/webp", extension: "webp" };
  if (ascii(bytes, 4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(bytes, 8, 12))) {
    return { mime: "image/avif", extension: "avif" };
  }
  return null;
}

const publicPrefix = (supabaseUrl: string) => `${supabaseUrl}/storage/v1/object/public/${IMAGE_BUCKET}/`;

/** Pictures must ship with the site or come from this project's own bucket. */
export function hasOnlyOwnImages(images: CatalogImage[], supabaseUrl: string): boolean {
  return images.every(
    (image) => image.src.startsWith("/images/") || image.src.startsWith(publicPrefix(supabaseUrl)),
  );
}

/** Deletes uploaded files that no product or service uses any more. Never blocks the change itself. */
export async function removeUnusedImages(
  client: SupabaseClient,
  supabaseUrl: string,
  candidates: CatalogImage[],
) {
  const prefix = publicPrefix(supabaseUrl);
  const uploaded = candidates.map((image) => image.src).filter((src) => src.startsWith(prefix));
  if (uploaded.length === 0) return;

  const [products, services] = await Promise.all([
    client.from("products").select("images"),
    client.from("services").select("images"),
  ]);
  if (products.error || services.error) return;
  const inUse = new Set(
    [...products.data, ...services.data].flatMap((row) =>
      (row.images as CatalogImage[]).map((image) => image.src),
    ),
  );
  const unused = uploaded.filter((src) => !inUse.has(src)).map((src) => src.slice(prefix.length));
  if (unused.length === 0) return;
  const { error } = await client.storage.from(IMAGE_BUCKET).remove(unused);
  if (error) console.error(`[admin] Unused photos were not deleted: ${error.message}`);
}
