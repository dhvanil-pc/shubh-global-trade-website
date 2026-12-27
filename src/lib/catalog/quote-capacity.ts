import { formatLph } from "@/lib/catalog/capacity";

/** Only a plain number from our own capacity scale is accepted from a link. */
export function readCapacity(value: string | string[] | null | undefined): string {
  const lph = typeof value === "string" && /^\d{1,6}$/.test(value) ? Number(value) : 0;
  return lph > 0 ? `${formatLph(lph)} LPH` : "";
}
