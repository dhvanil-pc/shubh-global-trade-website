import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { picturesInText } from "@/lib/blog/text";

export const IMAGE_BUCKET = "catalog";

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

export interface Picture {
  src: string;
}

/** The pictures of a product or service (images), a project or a blog post (image, and those in its text), a client or the company (logo) or a shared link. */
export function picturesIn(row: Record<string, unknown>): Picture[] {
  const inText = typeof row.body === "string" ? picturesInText(row.body) : [];
  return [row.images, row.image, row.logo, row.logo_on_dark, row.share_image, inText]
    .flat()
    .filter((value): value is Picture => Boolean(value));
}

/** Pictures must ship with the site or come from this project's own bucket. */
export function hasOnlyOwnImages(pictures: Picture[], supabaseUrl: string): boolean {
  return pictures.every(({ src }) => src.startsWith("/images/") || src.startsWith(publicPrefix(supabaseUrl)));
}

/**
 * True when a form still names an uploaded photo that was deleted since, for example because the same item was
 * changed in another window. `known` are the photos the item has now. An unclear answer does not stop anyone.
 */
export async function namesDeletedPhoto(
  client: SupabaseClient,
  supabaseUrl: string,
  pictures: Picture[],
  known: Picture[],
): Promise<boolean> {
  const prefix = publicPrefix(supabaseUrl);
  const kept = new Set(known.map(({ src }) => src));
  const added = pictures.map(({ src }) => src).filter((src) => src.startsWith(prefix) && !kept.has(src));
  const found = await Promise.all(
    added.map((src) =>
      client.storage
        .from(IMAGE_BUCKET)
        .exists(src.slice(prefix.length))
        .then(
          ({ data }) => data,
          () => true,
        ),
    ),
  );
  return found.includes(false);
}

/** Deletes uploaded files that nothing on the website uses any more. Never blocks the change itself. */
export async function removeUnusedImages(client: SupabaseClient, supabaseUrl: string, candidates: Picture[]) {
  const prefix = publicPrefix(supabaseUrl);
  const uploaded = candidates.map(({ src }) => src).filter((src) => src.startsWith(prefix));
  if (uploaded.length === 0) return;

  const answers = await Promise.all([
    client.from("products").select("images"),
    client.from("product_models").select("images"),
    client.from("services").select("images"),
    client.from("projects").select("image"),
    client.from("clients").select("logo"),
    client.from("blog_posts").select("image, share_image, body"),
    client.from("page_seo").select("*"),
    client.from("site_settings").select("*"),
  ]);
  // Without a complete answer it is not certain that a file is unused.
  if (answers.some((answer) => answer.error)) return;
  const rows = answers.flatMap((answer) => answer.data as Record<string, unknown>[]);
  const inUse = new Set(rows.flatMap(picturesIn).map(({ src }) => src));
  const unused = uploaded.filter((src) => !inUse.has(src)).map((src) => src.slice(prefix.length));
  if (unused.length === 0) return;
  const { error } = await client.storage.from(IMAGE_BUCKET).remove(unused);
  if (error) console.error(`[admin] Unused photos were not deleted: ${error.message}`);
}
