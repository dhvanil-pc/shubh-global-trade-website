"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/**
 * Fades the new page in over the old one. Wrap it around `<main>`, so the header stays still.
 * The new page is already loaded when this runs, so it adds no waiting. The look is in globals.css.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
