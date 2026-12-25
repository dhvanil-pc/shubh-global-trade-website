"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { setEnquiryStatus } from "@/lib/admin/enquiry-actions";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/enquiry";

/** What to do next, for the status it has now. */
const NEXT_STEP: Record<EnquiryStatus, string> = {
  new: "After you have talked, press Contacted.",
  contacted: "When everything is done, press Closed.",
  closed: "Nothing left to do.",
};

/** Three buttons, one of them pressed. The change is saved at once and can be taken back. */
export function EnquiryStatusButtons({ id, status }: { id: string; status: EnquiryStatus }) {
  const [current, showChange] = useOptimistic(status);
  const [notice, setNotice] = useState<NoticeContent | null>(null);
  const [, startTransition] = useTransition();

  /** On a low window the message lies over "Save note", so it goes when the owner starts to write. */
  useEffect(() => {
    if (!notice) return;
    const close = ({ target }: FocusEvent) => target instanceof HTMLTextAreaElement && setNotice(null);
    document.addEventListener("focusin", close);
    return () => document.removeEventListener("focusin", close);
  }, [notice]);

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
      <p className="mb-2 text-slate">{NEXT_STEP[current]}</p>
      <div
        role="group"
        aria-label="Status"
        className="grid grid-cols-[auto_auto_auto] rounded-control bg-mist p-0.5"
      >
        {ENQUIRY_STATUSES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={current === option}
            onClick={() => option !== current && change(option, current)}
            className="min-h-11 rounded-[4px] px-1.5 font-semibold text-navy hover:bg-stage aria-pressed:bg-navy aria-pressed:text-white max-[359px]:text-[0.9375rem]"
          >
            {STATUS_LABELS[option]}
          </button>
        ))}
      </div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
