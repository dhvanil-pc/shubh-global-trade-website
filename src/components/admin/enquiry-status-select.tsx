"use client";

import { ChevronDown } from "lucide-react";
import { STATUS_COLOURS, STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { cn } from "@/lib/utils";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/enquiry";

interface EnquiryStatusSelectProps {
  /** Whose enquiry it is, for people who cannot see the row. */
  name: string;
  status: EnquiryStatus;
  canFollowUp: boolean;
  onChange: (status: EnquiryStatus) => void;
}

/** The badge of a row, as a dropdown: the status can be changed without opening the enquiry. */
export function EnquiryStatusSelect({ name, status, canFollowUp, onChange }: EnquiryStatusSelectProps) {
  return (
    <div className={cn("relative inline-flex rounded-full", STATUS_COLOURS[status])}>
      <select
        aria-label={`Status of ${name}`}
        value={status}
        onChange={({ target }) => onChange(target.value as EnquiryStatus)}
        className="h-11 cursor-pointer appearance-none rounded-full border border-transparent bg-transparent pr-8 pl-3.5 text-[0.9375rem] font-semibold transition-colors duration-150 hover:border-current lg:h-9 lg:text-sm [&>option]:bg-white [&>option]:font-normal [&>option]:text-ink"
      >
        {ENQUIRY_STATUSES.filter((option) => canFollowUp || option !== "follow_up").map((option) => (
          <option key={option} value={option}>
            {STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2"
      />
    </div>
  );
}
