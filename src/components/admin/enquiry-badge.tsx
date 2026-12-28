import { cn } from "@/lib/utils";
import type { Enquiry, EnquiryStatus } from "@/types/enquiry";

/** What an enquiry is when it names no product or service. */
export const KIND_LABELS: Record<Enquiry["kind"], string> = {
  quote: "Quote request",
  contact: "Message from the contact page",
};

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  follow_up: "Follow-up",
  closed: "Closed",
};

export const STATUS_COLOURS: Record<EnquiryStatus, string> = {
  new: "bg-orange-soft text-orange",
  contacted: "bg-blue-soft text-blue",
  follow_up: "bg-purple-soft text-purple",
  closed: "bg-success-soft text-green",
};

export function EnquiryBadge({ status }: { status: EnquiryStatus }) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full px-2.5 py-1 text-sm leading-tight font-semibold",
        STATUS_COLOURS[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
