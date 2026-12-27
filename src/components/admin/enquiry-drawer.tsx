"use client";

import { Maximize2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";
import { EnquiryBadge } from "@/components/admin/enquiry-badge";
import { Button } from "@/components/ui/button";
import type { EnquiryStatus } from "@/types/enquiry";

interface EnquiryDrawerProps {
  /** Empty while it is closed. */
  id: string;
  name?: string;
  status?: EnquiryStatus;
  /** The enquiry was deleted, or the address is wrong. */
  isMissing: boolean;
  onClose: () => void;
  /** Not there while it loads. */
  children?: React.ReactNode;
}

/**
 * One enquiry beside the list, on a phone over the whole screen. It opens at the press with the name from the
 * row, and the rest follows. Escape, a press beside it, and the back button close it; something that was typed
 * and not saved is asked about first (`data-leave`, see UnsavedGuard).
 */
export function EnquiryDrawer({ id, name, status, isMissing, onClose, children }: EnquiryDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = id !== "";

  useEffect(() => {
    const dialog = ref.current;
    if (isOpen && !dialog?.open) {
      const { style, clientWidth } = document.documentElement;
      style.setProperty("--scrollbar", `${window.innerWidth - clientWidth}px`);
      dialog?.showModal();
      closeRef.current?.focus();
    }
    if (!isOpen && dialog?.open) dialog.close();
  }, [isOpen]);
  // The next enquiry starts at its top.
  useEffect(() => {
    if (id) ref.current?.scrollTo({ top: 0 });
  }, [id]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="enquiry-name"
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        // Through the button, so that "Leave without saving?" is asked here too.
        event.preventDefault();
        closeRef.current?.click();
      }}
      onClose={(event) => event.target === event.currentTarget && onClose()}
      onClick={(event) => event.target === event.currentTarget && closeRef.current?.click()}
      // --menu places the message about a saved change inside this panel, see Notice.
      className="drawer m-0 ml-auto h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-white text-ink shadow-raised [--menu:calc(100vw-33rem)] backdrop:bg-deep/45 sm:w-[31rem]"
    >
      <div className="sticky top-0 z-20 flex items-start gap-1 border-b border-line bg-white py-2.5 pr-2 pl-4 sm:pl-5">
        <div className="flex min-w-0 grow flex-wrap items-center gap-x-2.5 gap-y-1 py-1.5">
          <h2 id="enquiry-name" className="min-w-0 text-panel wrap-anywhere">
            {name ?? "Enquiry"}
          </h2>
          {status && <EnquiryBadge status={status} />}
        </div>
        {name && (
          <Button asChild variant="ghost" size="icon" className="max-sm:hidden">
            <AdminLink
              href={`${ADMIN_ROUTES.enquiries}/${id}`}
              aria-label="Open as a full page"
              title="Open as a full page"
            >
              <Maximize2 aria-hidden />
            </AdminLink>
          </Button>
        )}
        <Button
          ref={closeRef}
          type="button"
          data-leave=""
          variant="ghost"
          size="icon"
          aria-label="Close"
          title="Close"
          onClick={() => ref.current?.close()}
        >
          <X aria-hidden />
        </Button>
      </div>
      {isMissing ? (
        <p className="p-5 text-slate">This enquiry no longer exists.</p>
      ) : (
        (children ?? <DrawerLoading />)
      )}
    </dialog>
  );
}

function DrawerLoading() {
  return (
    <div role="status" className="p-5">
      <span className="sr-only">Loading...</span>
      <div aria-hidden className="space-y-4 motion-safe:animate-pulse">
        {["h-5 w-2/5", "h-11", "h-11", "h-5 w-1/3", "h-24"].map((look, index) => (
          <div key={index} className={`rounded-control bg-stage ${look}`} />
        ))}
      </div>
    </div>
  );
}
