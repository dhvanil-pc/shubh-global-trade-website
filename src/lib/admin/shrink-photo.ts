/** Longest side of a stored picture. The website never shows one larger. */
const PHOTO = { maxSide: 2400, quality: 0.85 };
/** Quality 1 keeps the letters of a logo sharp. */
const LOGO = { maxSide: 800, quality: 1 };
const LIGHT_FORMATS = ["image/webp", "image/avif"];
const SMALL_ENOUGH = 2 * 1024 * 1024;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

export interface PreparedPhoto {
  file: File;
  /** The shape of the picture. Zero when the browser cannot read it: the server then explains. */
  width: number;
  height: number;
}

/**
 * Turns an uploaded picture into WebP, no larger than the website needs, in the browser before it is sent.
 * Some browsers (Safari) cannot write WebP; there a JPEG is made smaller and stays a JPEG.
 * The original is kept when that is lighter.
 */
export async function shrinkPhoto(file: File, kind: "photo" | "logo" = "photo"): Promise<PreparedPhoto> {
  const { maxSide, quality } = kind === "logo" ? LOGO : PHOTO;
  try {
    const bitmap = await createImageBitmap(file);
    const original = { file, width: bitmap.width, height: bitmap.height };
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (LIGHT_FORMATS.includes(file.type) && file.size <= SMALL_ENOUGH && (kind === "photo" || scale === 1)) {
      bitmap.close();
      return original;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    let blob = await toBlob(canvas, "image/webp", quality);
    if (blob?.type !== "image/webp" && file.type === "image/jpeg")
      blob = await toBlob(canvas, "image/jpeg", quality);
    if (!blob || blob.size >= file.size) return original;
    return {
      file: new File([blob], file.name, { type: blob.type }),
      width: canvas.width,
      height: canvas.height,
    };
  } catch {
    return { file, width: 0, height: 0 };
  }
}
