import { ADMIN_ROUTES } from "@/config/admin";
import { fromFields, toFields } from "@/lib/admin/dates";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/enquiry";

/** What the list of enquiries shows. It stands in the address, so the list, the export and a reload agree. */

export const ENQUIRY_DATES = [
  { value: "", label: "Any date" },
  { value: "today", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "month", label: "This month" },
  { value: "custom", label: "Choose dates" },
] as const;
export type EnquiryDates = (typeof ENQUIRY_DATES)[number]["value"];

export const ENQUIRY_SORTS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "name", label: "Name" },
  { value: "due", label: "Follow-up date" },
] as const;
export type EnquirySort = (typeof ENQUIRY_SORTS)[number]["value"];

export interface EnquiryView {
  status: EnquiryStatus | null;
  query: string;
  dates: EnquiryDates;
  /** Only with "custom". Written as 2026-12-31, or empty for an open end. */
  from: string;
  to: string;
  sort: EnquirySort;
  page: number;
  /** The enquiry in the side panel. */
  open: string;
}

export const ALL_ENQUIRIES: EnquiryView = {
  status: null,
  query: "",
  dates: "",
  from: "",
  to: "",
  sort: "newest",
  page: 1,
  open: "",
};

/** Follow-ups start with what is due first. Everything else starts with the newest. */
export const usualSort = (status: EnquiryStatus | null): EnquirySort =>
  status === "follow_up" ? "due" : "newest";

export type SearchParams = Record<string, string | string[] | undefined>;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function viewFrom(search: SearchParams): EnquiryView {
  const one = (name: string) => {
    const value = search[name];
    return typeof value === "string" ? value.trim() : "";
  };
  const day = (name: string) => (DAY.test(one(name)) && fromFields(one(name), "00:00") ? one(name) : "");
  const status = ENQUIRY_STATUSES.find((value) => value === one("status")) ?? null;
  const dates = ENQUIRY_DATES.find(({ value }) => value === one("date"))?.value ?? "";
  return {
    status,
    query: one("q").slice(0, 80),
    dates,
    from: dates === "custom" ? day("from") : "",
    to: dates === "custom" ? day("to") : "",
    sort: ENQUIRY_SORTS.find(({ value }) => value === one("sort"))?.value ?? usualSort(status),
    page: Math.min(10_000, Math.max(1, Math.trunc(Number(one("page"))) || 1)),
    open: one("open").slice(0, 40),
  };
}

/** Only what is not the usual view goes into the address. */
function searchFor(view: EnquiryView): URLSearchParams {
  const search = new URLSearchParams();
  if (view.status) search.set("status", view.status);
  if (view.query) search.set("q", view.query);
  if (view.dates) search.set("date", view.dates);
  if (view.dates === "custom") {
    if (view.from) search.set("from", view.from);
    if (view.to) search.set("to", view.to);
  }
  if (view.sort !== usualSort(view.status)) search.set("sort", view.sort);
  if (view.page > 1) search.set("page", String(view.page));
  if (view.open) search.set("open", view.open);
  return search;
}

const withSearch = (path: string, search: URLSearchParams) => (search.size > 0 ? `${path}?${search}` : path);

export const enquiriesPath = (view: EnquiryView) => withSearch(ADMIN_ROUTES.enquiries, searchFor(view));

/** The file holds everything the list would show, on all its pages. */
export const enquiriesFilePath = (view: EnquiryView) =>
  withSearch(ADMIN_ROUTES.enquiriesFile, searchFor({ ...view, page: 1, open: "" }));

/** Something hides a part of the enquiries. */
export const isNarrowed = ({ status, query, dates, from, to }: EnquiryView) =>
  Boolean(status || query || (dates === "custom" ? from || to : dates));

const moveDay = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** The first moment that counts and the first one that does not, by the days of India. Null means no limit. */
export function dateRange(
  { dates, from, to }: Pick<EnquiryView, "dates" | "from" | "to">,
  now = new Date(),
): { from: string | null; before: string | null } {
  const today = toFields(now.toISOString()).date;
  const start = (day: string) => fromFields(day, "00:00");
  switch (dates) {
    case "":
      return { from: null, before: null };
    case "today":
      return { from: start(today), before: null };
    case "7":
    case "30":
      return { from: start(moveDay(today, 1 - Number(dates))), before: null };
    case "month":
      return { from: start(`${today.slice(0, 8)}01`), before: null };
    case "custom": {
      // Two days in the wrong order mean the same days.
      const [first, last] = from && to && from > to ? [to, from] : [from, to];
      return { from: first ? start(first) : null, before: last ? start(moveDay(last, 1)) : null };
    }
  }
}
