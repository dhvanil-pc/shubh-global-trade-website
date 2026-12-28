"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";
import { SignInLink } from "@/components/admin/sign-in-link";

export interface NoticeContent {
  ok: boolean;
  text: string;
  /** Takes the change back. */
  undo?: () => void;
}

/** Long enough to read it and to press Undo. */
const VISIBLE_MS = 10_000;

/**
 * Says what just happened, in one place near the thumb. Good news goes by itself, but not while the pointer or
 * the keyboard is on it. A problem stays until it is closed.
 */
export function Notice({ notice, onClose }: { notice: NoticeContent | null; onClose: () => void }) {
  const [isHeld, setIsHeld] = useState(false);
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (!notice?.ok || isHeld) return;
    const timer = setTimeout(() => close(), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice, isHeld]);

  return (
    <div
      role={notice && !notice.ok ? "alert" : "status"}
      className="pointer-events-none fixed inset-x-5 bottom-20 z-40 flex justify-center lg:bottom-6 lg:left-[calc(var(--menu)+4rem)]"
    >
      {notice && (
        <div
          onPointerEnter={() => setIsHeld(true)}
          onPointerLeave={() => setIsHeld(false)}
          onFocus={() => setIsHeld(true)}
          onBlur={() => setIsHeld(false)}
          className="on-navy status-in pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-card bg-deep py-2 pr-2 pl-4 text-white shadow-raised"
        >
          {notice.ok ? (
            <CircleCheck aria-hidden className="size-6 shrink-0 text-cyan" />
          ) : (
            <CircleAlert aria-hidden className="size-6 shrink-0 text-warning-soft" />
          )}
          <p className="min-w-0 grow py-1.5 leading-snug">
            {notice.text}
            <SignInLink message={notice.text} />
          </p>
          {notice.undo && (
            <button
              type="button"
              // The button goes away with its message, so it can no longer say that the keyboard left it.
              onClick={() => {
                setIsHeld(false);
                notice.undo?.();
              }}
              className="min-h-11 rounded-control px-3 font-semibold underline underline-offset-4 hover:text-sky"
            >
              Undo
            </button>
          )}
          <button
            type="button"
            aria-label="Close message"
            onClick={() => {
              setIsHeld(false);
              onClose();
            }}
            className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-navy-line"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
