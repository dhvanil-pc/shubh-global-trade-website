"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const FRESH_FOR_MS = 15_000;

/**
 * Pages open from memory, so they appear at once. A page about new enquiries must also be up to date:
 * it asks for the newest version when it is older than 15 seconds, on opening and on coming back to the tab.
 */
export function KeepFresh({ readAt }: { readAt: number }) {
  const router = useRouter();
  const latest = useRef(readAt);

  useEffect(() => {
    latest.current = readAt;
  }, [readAt]);

  useEffect(() => {
    function refreshIfOld() {
      // The page carries the time of the server. On a computer whose clock is behind, that lies ahead.
      const age = Math.abs(Date.now() - latest.current);
      if (document.visibilityState !== "visible" || age < FRESH_FOR_MS) return;
      latest.current = Date.now();
      router.refresh();
    }
    refreshIfOld();
    window.addEventListener("focus", refreshIfOld);
    document.addEventListener("visibilitychange", refreshIfOld);
    return () => {
      window.removeEventListener("focus", refreshIfOld);
      document.removeEventListener("visibilitychange", refreshIfOld);
    };
  }, [router]);

  return null;
}
