"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { PAGE_CHANGE } from "@/lib/page-change";

/**
 * The thin line at the top of the screen while the next page loads. It waits a moment before it shows, so a page
 * that opens at once has no flash. The movement is in globals.css. Needs a Suspense boundary around it.
 */
export function PageProgress() {
  const lineRef = useRef<HTMLDivElement>(null);
  const here = `${usePathname()}?${useSearchParams()}`;

  useEffect(() => {
    const line = lineRef.current;
    const show = (isLoading: boolean) => line?.toggleAttribute("data-loading", isLoading);
    const start = (event: Event) => {
      const next = new URL((event as CustomEvent<string>).detail, location.href);
      show(`${next.pathname}?${next.searchParams}` !== here);
    };
    // A new address means that the new page, or its loading screen, is now visible.
    show(false);
    window.addEventListener(PAGE_CHANGE, start);
    return () => window.removeEventListener(PAGE_CHANGE, start);
  }, [here]);

  return <div ref={lineRef} aria-hidden className="page-progress" />;
}
