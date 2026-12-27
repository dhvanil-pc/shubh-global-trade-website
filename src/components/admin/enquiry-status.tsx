"use client";

import { Check } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { useNotice } from "@/components/admin/notice-area";
import { setEnquiryStatus } from "@/lib/admin/enquiry-actions";
import { cn } from "@/lib/utils";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/enquiry";

const COLOURS: Record<EnquiryStatus, { dot: string; pressed: string }> = {
  new: {
    dot: "bg-orange",
    pressed: "aria-pressed:border-orange aria-pressed:bg-orange-soft aria-pressed:text-orange",
  },
  contacted: {
    dot: "bg-blue",
    pressed: "aria-pressed:border-blue aria-pressed:bg-blue-soft aria-pressed:text-blue",
  },
  follow_up: {
    dot: "bg-purple",
    pressed: "aria-pressed:border-purple aria-pressed:bg-purple-soft aria-pressed:text-purple",
  },
  closed: {
    dot: "bg-green",
    pressed: "aria-pressed:border-green aria-pressed:bg-success-soft aria-pressed:text-green",
  },
};

interface EnquiryStatusButtonsProps {
  id: string;
  status: EnquiryStatus;
  /** A date and time is set. */
  hasFollowUp: boolean;
  /** False until the database can keep follow-ups. */
  canFollowUp: boolean;
}

/** One of the buttons is pressed. The change is saved at once and can be taken back. */
export function EnquiryStatusButtons({ id, status, hasFollowUp, canFollowUp }: EnquiryStatusButtonsProps) {
  const [current, showChange] = useOptimistic(status);
  const [, startTransition] = useTransition();
  const setNotice = useNotice();

  /** What to do next, for the status it has now. */
  const nextStep: Record<EnquiryStatus, string> = {
    new: "After you have talked, press Contacted.",
    contacted: "When everything is done, press Closed.",
    follow_up: hasFollowUp
      ? "After you have talked again, press Contacted or Closed."
      : "Choose a date and time under Schedule Follow-up.",
    closed: "Nothing left to do.",
  };

  function change(next: EnquiryStatus, before: EnquiryStatus | null) {
    startTransition(async () => {
      showChange(next);
      const result = await setEnquiryStatus(id, next).catch(() => null);
      setNotice(
        result?.ok
          ? {
              ok: true,
              text: `This enquiry is now marked "${STATUS_LABELS[next]}".`,
              undo: before ? () => change(before, null) : undefined,
            }
          : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
      );
    });
  }

  return (
    <>
      <div role="group" aria-label="Status" className="grid grid-cols-2 gap-2 sm:max-xl:grid-cols-4">
        {ENQUIRY_STATUSES.filter((option) => canFollowUp || option !== "follow_up").map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={current === option}
            onClick={() => option !== current && change(option, current)}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-control border border-line bg-white px-3 text-[0.9375rem] font-semibold whitespace-nowrap max-[359px]:gap-1.5 max-[359px]:px-2 text-ink transition-colors duration-150 hover:bg-mist",
              COLOURS[option].pressed,
            )}
          >
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", COLOURS[option].dot)} />
            {STATUS_LABELS[option]}
            {current === option && <Check aria-hidden className="ml-auto size-4.5 shrink-0" />}
          </button>
        ))}
      </div>
      <p className="mt-2.5 text-[0.9375rem] text-slate">{nextStep[current]}</p>
    </>
  );
}
