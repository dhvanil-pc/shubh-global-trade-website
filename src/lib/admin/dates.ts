/** Dates as the owner reads them, in Indian time wherever the server runs. */
const ZONE = "Asia/Kolkata";
const DAY = 24 * 60 * 60 * 1000;

const dayOf = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: ZONE });

/** "Today, 3:15 PM", "Yesterday, 3:15 PM" "24 Dec, 3:15 PM", or with the year when it is not this one. */
export function formatWhen(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const time = date
    .toLocaleTimeString("en-IN", { timeZone: ZONE, hour: "numeric", minute: "2-digit", hour12: true })
    .toUpperCase();
  if (dayOf(date) === dayOf(now)) return `Today, ${time}`;
  if (dayOf(date) === dayOf(new Date(now.getTime() - DAY))) return `Yesterday, ${time}`;
  const day = date.toLocaleDateString("en-IN", {
    timeZone: ZONE,
    day: "numeric",
    month: "short",
    year: dayOf(date).slice(0, 4) === dayOf(now).slice(0, 4) ? undefined : "numeric",
  });
  return `${day}, ${time}`;
}
