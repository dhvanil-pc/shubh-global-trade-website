"use client";

import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { FormContact } from "@/components/forms/form-status";
import type { QuoteOptionGroup } from "@/components/forms/quote-form";
import { ROUTES } from "@/config/routes";
import { labels } from "@/content/labels";
import { readCapacity } from "@/lib/catalog/quote-capacity";
import type { QuoteChoice } from "@/lib/catalog/quote-options";

/** The link that opened the window, with the product it asks for. */
const pressed: { href: string } = { href: ROUTES.quote };

/*
 * The form is loaded when the window is first opened, so no page waits for it. When it cannot be loaded (a weak
 * connection, or a page left open while the website was updated), the visitor goes to the quote page instead,
 * which brings the form, Call and WhatsApp with it.
 */
const QuoteForm = lazy(() =>
  import("@/components/forms/quote-form")
    .then((m) => ({ default: m.QuoteForm }))
    .catch(() => {
      location.assign(pressed.href);
      return new Promise<never>(() => {});
    }),
);

interface QuoteDialogProps extends FormContact {
  groups: QuoteOptionGroup[];
  /** What the form starts with, for each product, service and model a link can ask for. */
  choices: Record<string, QuoteChoice>;
}

/**
 * Every link to the quote page opens this window instead. The page itself stays for direct visits, for a new
 * tab, and for a press before this code has loaded.
 */
export function QuoteDialog({ groups, choices, phone, help }: QuoteDialogProps) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openedFrom = useRef<{ link: HTMLElement; path: string; scroll: number } | null>(null);
  const [request, setRequest] = useState<{ selected: string; capacity: string; message: string } | null>(
    null,
  );
  const [round, setRound] = useState(0);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.target) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== ROUTES.quote) return;
      if (location.pathname === ROUTES.quote) return;
      // Stops the browser and the router from leaving the page.
      event.preventDefault();
      pressed.href = link.href;
      openedFrom.current = { link, path: location.pathname, scroll: window.scrollY };
      // After sending, the next opening starts with an empty form. Otherwise what was typed is kept.
      if (!dialogRef.current?.querySelector("form")) setRound((value) => value + 1);
      const choice = choices[url.searchParams.get("item") ?? ""];
      setRequest({
        selected: choice?.item ?? "",
        message: choice?.message ?? "",
        capacity: readCapacity(url.searchParams.get("capacity")),
      });
      dialogRef.current?.showModal();
    }
    // Capture: this has to run before the link's own handler.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [choices]);

  /* A link inside the window, such as the privacy policy, leads away from it. */
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  function onClose() {
    const from = openedFrom.current;
    if (!from || from.path !== location.pathname) return;
    window.scrollTo({ top: from.scroll, behavior: "instant" });
    // The phone menu closes when its button is pressed, so the focus goes back to the menu button.
    const target = from.link.isConnected
      ? from.link
      : document.querySelector<HTMLElement>('[aria-controls="mobile-menu"]');
    target?.focus({ preventScroll: true });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quote-window-heading"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
      className="m-auto max-h-[96dvh] w-[calc(100%-2rem)] max-w-2xl scroll-pt-20 overflow-y-auto overscroll-contain rounded-card bg-white p-0 text-ink backdrop:bg-deep/85 max-md:m-0 max-md:h-dvh max-md:max-h-none max-md:w-full max-md:max-w-none max-md:rounded-none"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-white py-2 pr-2 pl-4 md:pl-6">
        <h2 id="quote-window-heading" className="text-h3">
          {labels.quoteHeading}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
          className="grid size-11 shrink-0 place-items-center rounded-control text-navy transition-colors duration-150 hover:bg-mist"
        >
          <X aria-hidden className="size-6" />
        </button>
      </div>
      <div className="p-4 md:px-6 md:py-5 md:[&_form]:space-y-4 md:[&_textarea]:h-20 md:[&_textarea]:min-h-0">
        {request && (
          <Suspense fallback={<FormLoading />}>
            <QuoteForm
              key={`${round}|${request.selected}|${request.capacity}|${request.message}`}
              groups={groups}
              selected={request.selected}
              capacity={request.capacity}
              message={request.message}
              phone={phone}
              help={help}
            />
          </Suspense>
        )}
      </div>
    </dialog>
  );
}

/** Grey shapes where the boxes will stand, so nothing jumps when the form arrives. */
function FormLoading() {
  return (
    <div role="status" className="space-y-5 md:space-y-4">
      <span className="sr-only">Opening the form...</span>
      <div aria-hidden className="grid gap-5 motion-safe:animate-pulse md:grid-cols-2 md:gap-4">
        {["md:col-span-2", "", "", "", "", "md:col-span-2"].map((width, index) => (
          <div key={index} className={width}>
            <div className="h-4 w-32 rounded-control bg-stage" />
            <div className="mt-2 h-12 rounded-control bg-mist" />
          </div>
        ))}
      </div>
    </div>
  );
}
