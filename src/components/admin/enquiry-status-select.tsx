"use client";

import { ChevronDown } from "lucide-react";
import { STATUS_COLOURS, STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { cn } from "@/lib/utils";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/enquiry";

interface EnquiryStatusSelectProps {
  /** What it changes, for people who cannot see what stands around it. */
  label: string;
  status: EnquiryStatus;
  canFollowUp: boolean;
  /** In a row of the list it is a small badge; on an enquiry it is a box over the whole width. */
  isBadge?: boolean;
  onChange: (status: EnquiryStatus) => void;
}

/**
 * The status as a dropdown, in the colour of the status it has now. Where the browser can draw the open list itself,
 * it gets the look of the panel, see "status-picker" in globals.css.
 */
export function EnquiryStatusSelect(props: EnquiryStatusSelectProps) {
  const { label, status, canFollowUp, isBadge, onChange } = props;
  return (
    <div
      className={cn(
        "relative",
        isBadge ? "inline-flex rounded-full" : "flex rounded-control",
        STATUS_COLOURS[status],
      )}
    >
      {!isBadge && (
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 size-2.5 -translate-y-1/2 rounded-full bg-current"
        />
      )}
      <select
        aria-label={label}
        value={status}
        onChange={({ target }) => onChange(target.value as EnquiryStatus)}
        className={cn(
          "status-picker cursor-pointer appearance-none border bg-transparent font-semibold transition-colors duration-150 hover:border-current [&>option]:bg-white [&>option]:font-normal [&>option]:text-ink",
          isBadge
            ? "h-11 rounded-full border-transparent pr-8 pl-3.5 text-[0.9375rem] lg:h-9 lg:text-sm"
            : "h-(--field-height) w-full rounded-control border-current/35 pr-10 pl-9 text-left text-base",
        )}
      >
        {ENQUIRY_STATUSES.filter((option) => canFollowUp || option !== "follow_up").map((option) => (
          <option key={option} value={option}>
            {STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2",
          isBadge ? "right-2.5 size-4" : "right-3 size-5",
        )}
      />
    </div>
  );
}
