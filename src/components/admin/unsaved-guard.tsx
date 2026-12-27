"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

interface NavigateEvent extends Event {
  navigationType: string;
  destination: { key: string };
}

declare global {
  interface Window {
    /** Not in the types of TypeScript yet, and not in every browser. */
    navigation?: EventTarget & { traverseTo: (key: string) => void };
  }
}

/** Shared, because a page can hold two forms: "Leave without saving" is asked once for all of them. */
let isLeaving = false;

/** Asks before a link, Cancel, "Sign out", the back button or closing the tab throws away what was typed. */
export function UnsavedGuard({ isDirty }: { isDirty: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  /** What was pressed. It goes on after "Leave without saving". */
  const goOn = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!isDirty) return;
    isLeaving = false;
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!isLeaving) event.preventDefault();
    };
    const onClick = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("a[href], [data-sign-out], [data-leave], [data-leave] button")
          : null;
      if (isLeaving || !link || event.defaultPrevented) return;
      if (link.getAttribute("target") === "_blank" || event.ctrlKey || event.metaKey) return;
      // Calling and writing an email open another app, and this page stays.
      if (link instanceof HTMLAnchorElement && /^(tel|mailto):$/.test(link.protocol)) return;
      event.preventDefault();
      event.stopPropagation();
      goOn.current = () => link.click();
      dialogRef.current?.showModal();
    };
    /** The back button. A browser that cannot stop it (older Safari) goes back as it always did. */
    const onBack = (event: Event) => {
      const { navigationType, destination } = event as NavigateEvent;
      if (isLeaving || event.defaultPrevented || navigationType !== "traverse" || !event.cancelable) return;
      event.preventDefault();
      const { key } = destination;
      goOn.current = () => window.navigation?.traverseTo(key);
      dialogRef.current?.showModal();
    };
    window.addEventListener("beforeunload", onLeave);
    // Capture: this has to run before the link's own handler.
    window.addEventListener("click", onClick, true);
    window.navigation?.addEventListener("navigate", onBack);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      window.removeEventListener("click", onClick, true);
      window.navigation?.removeEventListener("navigate", onBack);
    };
  }, [isDirty]);

  const stay = () => dialogRef.current?.close();
  function leave() {
    isLeaving = true;
    dialogRef.current?.close();
    goOn.current?.();
  }

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby="unsaved-title"
      aria-describedby="unsaved-text"
      className="m-auto w-[calc(100%-2.5rem)] max-w-md rounded-card bg-white p-6 text-ink shadow-raised backdrop:bg-deep/60"
    >
      <h2 id="unsaved-title" className="text-h3">
        Leave without saving?
      </h2>
      <p id="unsaved-text" className="mt-2 text-slate">
        What you changed on this page will be lost.
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" onClick={leave}>
          Leave without saving
        </Button>
        <Button type="button" onClick={stay}>
          Stay on this page
        </Button>
      </div>
    </dialog>
  );
}
