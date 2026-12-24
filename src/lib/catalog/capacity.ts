import type { Product } from "@/types/catalog";

/** The scale runs from 10 to 100,000 litres per hour, ten times more at each mark. */
export const SCALE_MARKS = [10, 100, 1_000, 10_000, 100_000];
/** Sizes the minus and plus buttons step through. */
export const SIZE_STEPS = [
  10, 15, 25, 50, 100, 250, 500, 1_000, 2_000, 5_000, 10_000, 20_000, 50_000, 100_000,
];
const DECADES = SCALE_MARKS.length - 1;
const MIN_WIDTH_PERCENT = 4;

export const toPercent = (lph: number) =>
  Math.min(100, Math.max(0, (Math.log10(lph / SCALE_MARKS[0]) / DECADES) * 100));

/** Position of a product's range on the scale, or null when it has no hourly capacity. */
export function capacityBar(product: Pick<Product, "capacityMinLph" | "capacityMaxLph">) {
  const { capacityMinLph: min, capacityMaxLph: max } = product;
  if (!min || !max || max < min) return null;
  const left = Math.min(toPercent(min), 100 - MIN_WIDTH_PERCENT);
  return { left, width: Math.max(toPercent(max) - left, MIN_WIDTH_PERCENT) };
}

export const formatLph = (value: number) => value.toLocaleString("en-US");

/** Slider positions run from 0 to 100 percent of the scale. Values are rounded the way people say them. */
export function lphAt(percent: number): number {
  const raw = SCALE_MARKS[0] * 10 ** ((percent / 100) * DECADES);
  const step = 10 ** (Math.floor(Math.log10(raw)) - 1);
  return Math.round(raw / step) * step;
}

export function covers(product: Pick<Product, "capacityMinLph" | "capacityMaxLph">, lph: number): boolean {
  const { capacityMinLph: min, capacityMaxLph: max } = product;
  return min !== null && max !== null && lph >= min && lph <= max;
}

/** The next listed size in that direction, or the same size at either end. */
export function stepSize(lph: number, direction: 1 | -1): number {
  const sizes = direction === 1 ? SIZE_STEPS : SIZE_STEPS.toReversed();
  return sizes.find((size) => (size - lph) * direction > 0) ?? lph;
}
