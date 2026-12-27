"use client";

import { Check, CircleCheck } from "lucide-react";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { Button } from "@/components/ui/button";
import { setEnquiryStatus } from "@/lib/admin/enquiry-actions";

interface PendingEnquiry {
  id: string;
  name: string;
  /** Who and what, made on the server. */
  about: React.ReactNode;
  /** Call and WhatsApp, made on the server. */
  contact: React.ReactNode;
}

interface PendingEnquiriesProps {
  items: PendingEnquiry[];
  /** Said when nobody waits. */
  emptyText: string;
}

/** The people who wait for an answer. One press marks a person as contacted; Undo puts them back. */
export function PendingEnquiries({ items, emptyText }: PendingEnquiriesProps) {
  const [notice, setNotice] = useState<NoticeContent | null>(null);
  const [, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);
  /** The row goes at once, and comes back by itself if the change could not be saved. */
  const [waiting, takeOut] = useOptimistic(items, (current, id: string) =>
    current.filter((item) => item.id !== id),
  );

  function mark(id: string, name: string) {
    // The pressed button disappears, so the keyboard keeps its place in the list.
    listRef.current?.focus({ preventScroll: true });
    startTransition(async () => {
      takeOut(id);
      const result = await setEnquiryStatus(id, "contacted").catch(() => null);
      setNotice(
        result?.ok
          ? { ok: true, text: `${name} is marked as contacted.`, undo: () => putBack(id, name) }
          : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
      );
    });
  }

  function putBack(id: string, name: string) {
    startTransition(async () => {
      const result = await setEnquiryStatus(id, "new").catch(() => null);
      setNotice(
        result?.ok
          ? { ok: true, text: `${name} is waiting for an answer again.` }
          : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
      );
    });
  }

  return (
    <div ref={listRef} tabIndex={-1} className="outline-none">
      {waiting.length === 0 ? (
        <p className="flex items-center gap-3 border-t border-line pt-4 text-slate">
          <CircleCheck aria-hidden className="size-6 shrink-0 stroke-[1.75] text-green" />
          {emptyText}
        </p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {waiting.map(({ id, name, about, contact }) => (
            <li
              key={id}
              className="group relative flex flex-wrap items-center gap-x-4 gap-y-2.5 py-3.5 last:pb-0"
            >
              <div className="min-w-0 flex-1 basis-60">{about}</div>
              <div className="flex items-center gap-2 min-[360px]:shrink-0">
                {contact}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Mark as Contacted: ${name}`}
                  onClick={() => mark(id, name)}
                  className="relative z-10 gap-1.5 max-[359px]:shrink max-[359px]:px-2 max-[359px]:leading-tight"
                >
                  <Check aria-hidden className="max-[359px]:hidden" />
                  Mark as Contacted
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
