import { WEEK, type OpeningHours, type SiteSettings, type Weekday } from "@/types/site";

/** Phone numbers, links and opening hours, written the way people read them. Safe to use in the browser. */

/** "+919898817740" becomes "+91 98988 17740". Other formats are returned unchanged. */
export function formatPhone(phone: string): string {
  const match = /^\+91(\d{5})(\d{5})$/.exec(phone);
  return match ? `+91 ${match[1]} ${match[2]}` : phone;
}

/** Indian mobile and landline numbers, or a full international number. Spaces, dashes and brackets are fine. */
export function isPhoneNumber(value: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+") && !digits.startsWith("91"))
    return digits.length >= 8 && digits.length <= 15;
  const national = digits.replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[1-9]\d{9}$/.test(national);
}

/** "98988 17740" becomes "+919898817740". */
export function toInternational(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+")) return `+${digits}`;
  return `+91${digits.replace(/^(91|0)(?=\d{10}$)/, "")}`;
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

/** A Google Maps link contains the position of the shop. */
export function mapPosition(embedUrl: string | null): { latitude: number; longitude: number } | null {
  const longitude = /!2d(-?\d+(?:\.\d+)?)/.exec(embedUrl ?? "")?.[1];
  const latitude = /!3d(-?\d+(?:\.\d+)?)/.exec(embedUrl ?? "")?.[1];
  return latitude && longitude ? { latitude: Number(latitude), longitude: Number(longitude) } : null;
}

export function directionsHref(settings: SiteSettings): string {
  const position = mapPosition(settings.mapEmbedUrl);
  const target = position ? `${position.latitude},${position.longitude}` : fullAddress(settings);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(target)}`;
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
