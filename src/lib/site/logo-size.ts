import type { SizedImage } from "@/types/site";

/** Every logo covers about the same area, whatever its shape, within these limits (in pixels). */
const LOGO_AREA = 7600;
const MAX_WIDTH = 158;
const MAX_HEIGHT = 80;

export function logoWidth({ width, height }: Pick<SizedImage, "width" | "height">): number {
  const ratio = width / height;
  return Math.round(Math.min(Math.sqrt(LOGO_AREA * ratio), MAX_WIDTH, MAX_HEIGHT * ratio));
}
