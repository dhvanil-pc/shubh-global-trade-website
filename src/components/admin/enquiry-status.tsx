"use client";

import { useOptimistic, useTransition } from "react";
import { STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-status-select";
import { useNotice } from "@/components/admin/notice-area";
import { setEnquiryStatus } from "@/lib/admin/enquiry-actions";
import type { EnquiryStatus } from "@/types/enquiry";

interface EnquiryStatusFieldProps {
  id: string;
  status: EnquiryStatus;
  /** A date and time is set. */
  hasFollowUp: boolean;
  /** False until the database can keep follow-ups. */
  canFollowUp: boolean;
}

/** The status of one enquiry. A choice is saved at once and can be taken back. */
export function EnquiryStatusField({ id, status, hasFollowUp, canFollowUp }: EnquiryStatusFieldProps) {
  const [current, showChange] = useOptimistic(status);
  const [, startTransition] = useTransition();
  const setNotice = useNotice();

  /** What to do next, for the status it has now. */
  const nextStep: Record<EnquiryStatus, string> = {
    new: "After you have talked, choose Contacted.",
    contacted: "When everything is done, choose Closed.",
    follow_up: hasFollowUp
      ? "After you have talked again, choose Contacted or Closed."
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
      <EnquiryStatusSelect
        label="Status"
        status={current}
        canFollowUp={canFollowUp}
        onChange={(next) => next !== current && change(next, current)}
      />
      <p className="mt-2.5 text-[0.9375rem] text-slate">{nextStep[current]}</p>
    </>
  );
}
