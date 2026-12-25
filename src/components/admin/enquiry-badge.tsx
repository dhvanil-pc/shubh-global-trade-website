import { cn } from "@/lib/utils";
import type { EnquiryStatus } from "@/types/enquiry";

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  closed: "Closed",
};

const COLOURS: Record<EnquiryStatus, string> = {
  new: "bg-blue text-white",
  contacted: "bg-tide text-navy",
  closed: "bg-mist text-slate",
};

export function EnquiryBadge({ status }: { status: EnquiryStatus }) {
  return (
    <span
      className={cn(
        "inline-block rounded-control px-2.5 py-1 text-sm leading-tight font-semibold",
        COLOURS[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
