import { WEEK, type OpeningHours, type SiteSettings, type Weekday } from "@/types/site";

/** Phone numbers, links and opening hours, written the way people read them. Safe to use in the browser. */

/** "+919898817740" becomes "+91 98988 17740". Other formats are returned unchanged. */
export function formatPhone(phone: string): string {
  const match = /^\+91(\d{5})(\d{5})$/.exec(phone);
  return match ? `+91 ${match[1]} ${match[2]}` : phone;
}

/** "+91", "0" or both before the ten digits of an Indian number, also as "0091" or "+91 0". */
const INDIA = /^(?:0091|910|91|0)(?=\d{10}$)/;

/** Indian mobile and landline numbers, or a full international number. Spaces, dashes and brackets are fine. */
export function isPhoneNumber(value: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+") && !digits.startsWith("91"))
    return digits.length >= 8 && digits.length <= 15;
  const national = digits.replace(INDIA, "");
  return /^[1-9]\d{9}$/.test(national);
}

/** "98988 17740" becomes "+919898817740". */
export function toInternational(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+") && !INDIA.test(digits)) return `+${digits}`;
  return `+91${digits.replace(INDIA, "")}`;
}

export const phoneHref = (phone: string) => `tel:${phone}`;

export const whatsappHref = (number: string, message: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

export const fullAddress = ({ street, city, region, postalCode }: SiteSettings) =>
  `${street}, ${city}, ${region} ${postalCode}`;

/** "Sargasan, Gandhinagar". The part of town is the last thing written in the street address. */
export const shopPlace = ({ street, city }: SiteSettings) =>
  [street.split(",").at(-1)?.trim(), city].filter(Boolean).join(", ");

/** "We work in Gandhinagar, Ahmedabad and across Gujarat." The last place is the widest. */
export function areasText(areas: string[]): string {
  if (areas.length < 2) return areas.length ? `We work in ${areas[0]}.` : "";
  return `We work in ${areas.slice(0, -1).join(", ")} and across ${areas.at(-1)}.`;
}

/** "Ahmedabad • Gandhinagar • Across Gujarat". The cities stand in alphabetical order. */
export function servingText(areas: string[]): string {
  const cities = areas.slice(0, -1).sort();
  return cities.length ? [...cities, `Across ${areas.at(-1)}`].join(" • ") : servingShort(areas);
}

/** "Serving across Gujarat", where there is little room. */
export const servingShort = (areas: string[]) => `Serving across ${areas.at(-1)}`;

/**
 * Opens the shop itself in Google Maps. The map code from the panel holds the number Google gave the place
 * (after "!1s0x...:"). The position in that code is only the middle of the picture, not the pin, so it is never
 * used. Without a map code, Google Maps looks for the address.
 */
export function directionsHref(settings: SiteSettings): string {
  const place = /!1s0x[0-9a-f]+(?::|%3A)(0x[0-9a-f]+)/i.exec(settings.mapEmbedUrl ?? "")?.[1];
  return place
    ? `https://www.google.com/maps?cid=${BigInt(place)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress(settings))}`;
}

/** Where the pin of the map in Website Settings stands, for search engines. Null without a map or a pin. */
export function mapPoint(settings: SiteSettings): { latitude: number; longitude: number } | null {
  const found = /!2d(-?\d{1,3}\.\d+)!3d(-?\d{1,2}\.\d+)/.exec(settings.mapEmbedUrl ?? "");
  if (!found) return null;
  const [longitude, latitude] = [Number(found[1]), Number(found[2])];
  const round = (value: number) => Math.round(value * 1e5) / 1e5;
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
    ? { latitude: round(latitude), longitude: round(longitude) }
    : null;
}

/** "18:00" becomes "6:00 PM". */
function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

export interface HoursRow {
  /** "Monday to Saturday" or "Sunday". */
  label: string;
  /** "9:30 AM to 6:00 PM" or "Closed". */
  display: string;
  days: Weekday[];
  /** Null on a day the shop is closed. */
  times: { opens: string; closes: string } | null;
}

/** Days next to each other with the same hours become one line. */
export function openingRows(hours: OpeningHours): HoursRow[] {
  const rows: HoursRow[] = [];
  for (const day of WEEK) {
    const times = hours[day] ?? null;
    const last = rows.at(-1);
    if (last && last.times?.opens === times?.opens && last.times?.closes === times?.closes) {
      last.days.push(day);
      last.label = `${last.days[0]} to ${day}`;
    } else {
      const display = times ? `${formatTime(times.opens)} to ${formatTime(times.closes)}` : "Closed";
      rows.push({ label: day, display, days: [day], times });
    }
  }
  return rows;
}
