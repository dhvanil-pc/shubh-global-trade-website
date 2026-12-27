import {
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  CircleCheck,
  Inbox,
  Pencil,
  RefreshCw,
  StickyNote,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { formatWhen } from "@/lib/admin/dates";
import type { Enquiry, EnquiryEvent, EnquiryStatus } from "@/types/enquiry";

function describe({ kind, detail }: EnquiryEvent): { text: string; Icon: LucideIcon } {
  switch (kind) {
    case "status":
      return detail === "closed"
        ? { text: "Enquiry closed", Icon: CircleCheck }
        : { text: `Status updated to ${STATUS_LABELS[detail as EnquiryStatus]}`, Icon: RefreshCw };
    case "note_added":
      return { text: "Note added", Icon: StickyNote };
    case "note_edited":
      return { text: "Note edited", Icon: Pencil };
    case "note_deleted":
      return { text: "Note deleted", Icon: Trash2 };
    case "follow_up_set":
      return { text: `Follow-up scheduled for ${formatWhen(detail)}`, Icon: CalendarClock };
    case "follow_up_moved":
      return { text: `Follow-up rescheduled to ${formatWhen(detail)}`, Icon: CalendarCheck2 };
    case "follow_up_removed":
      return { text: "Follow-up removed", Icon: CalendarX2 };
  }
}

interface EnquiryHistoryProps {
  enquiry: Pick<Enquiry, "createdAt" | "status">;
  events: EnquiryEvent[];
}

/** What really happened, from the first day on. Pressing Call or WhatsApp is not listed: it proves nothing. */
export function EnquiryHistory({ enquiry, events }: EnquiryHistoryProps) {
  const lines = [
    { id: 0, text: "Enquiry received", Icon: Inbox, at: enquiry.createdAt },
    ...events.map((event) => ({ id: event.id, ...describe(event), at: event.created_at })),
  ];
  // The status was changed before this record existed.
  const isPartial = enquiry.status !== "new" && !events.some(({ detail }) => detail);
  return (
    <>
      <ol>
        {lines.map(({ id, text, Icon, at }) => (
          <li
            key={id}
            className="relative flex gap-3 pb-4 before:absolute before:top-8 before:bottom-0 before:left-4 before:w-px before:bg-line last:pb-0 last:before:hidden"
          >
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-soft text-blue"
            >
              <Icon className="size-4 stroke-2" />
            </span>
            <p className="flex min-w-0 grow flex-wrap items-baseline justify-between gap-x-4 pt-1 leading-snug">
              <span className="font-medium text-ink">{text}</span>
              <time dateTime={at} className="text-sm text-slate">
                {formatWhen(at)}
              </time>
            </p>
          </li>
        ))}
      </ol>
      {isPartial && (
        <p className="mt-3 text-sm text-slate">Earlier changes to this enquiry were not recorded.</p>
      )}
    </>
  );
}
