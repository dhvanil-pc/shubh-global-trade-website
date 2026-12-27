/** Dates as the owner reads them, in Indian time wherever the server runs. */
const ZONE = "Asia/Kolkata";
const DAY = 24 * 60 * 60 * 1000;

const dayOf = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: ZONE });

/** "Today, 3:15 PM", "Yesterday, 3:15 PM", "Tomorrow, 3:15 PM", "24 Dec, 3:15 PM", or with the year when it is not this one. */
export function formatWhen(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const time = date
    .toLocaleTimeString("en-IN", { timeZone: ZONE, hour: "numeric", minute: "2-digit", hour12: true })
    .toUpperCase();
  if (dayOf(date) === dayOf(now)) return `Today, ${time}`;
  if (dayOf(date) === dayOf(new Date(now.getTime() - DAY))) return `Yesterday, ${time}`;
  if (dayOf(date) === dayOf(new Date(now.getTime() + DAY))) return `Tomorrow, ${time}`;
  const day = date.toLocaleDateString("en-IN", {
    timeZone: ZONE,
    day: "numeric",
    month: "short",
    year: dayOf(date).slice(0, 4) === dayOf(now).slice(0, 4) ? undefined : "numeric",
  });
  return `${day}, ${time}`;
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const ago = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"} ago`;

/** "Just now", "5 minutes ago", "3 hours ago", "2 days ago", and the date from one week on. */
export function formatAgo(iso: string, now = new Date()): string {
  const passed = now.getTime() - new Date(iso).getTime();
  if (passed < MINUTE) return "Just now";
  if (passed < HOUR) return ago(Math.floor(passed / MINUTE), "minute");
  if (passed < DAY) return ago(Math.floor(passed / HOUR), "hour");
  if (passed < 7 * DAY) return ago(Math.floor(passed / DAY), "day");
  return formatWhen(iso, now).split(",")[0];
}

/** A moment as the two boxes of a form hold it: 2026-12-31 and 15:30, in Indian time. */
export const toFields = (iso: string) => ({
  date: dayOf(new Date(iso)),
  time: new Date(iso).toLocaleTimeString("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" }),
});

/** The way back. Null when the boxes do not hold a real date and time. India has one time all year. */
export function fromFields(date: string, time: string): string | null {
  const moment = new Date(`${date}T${time}:00+05:30`);
  return Number.isNaN(moment.getTime()) ? null : moment.toISOString();
}

/** "Sunday, 27 December 2026" */
export const formatToday = (now = new Date()) =>
  now.toLocaleDateString("en-GB", {
    timeZone: ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** A day from the database, written as 2026-12-31, as "31 Dec" or "Thu, 31 Dec". */
export const formatDay = (day: string, withWeekday = false) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: withWeekday ? "short" : undefined,
    day: "numeric",
    month: "short",
  });
