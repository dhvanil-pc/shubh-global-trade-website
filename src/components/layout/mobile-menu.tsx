"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isActivePath } from "@/components/layout/main-nav";
import { QuoteButton } from "@/components/shared/contact-buttons";
import { Button } from "@/components/ui/button";
import { MAIN_NAV } from "@/config/navigation";

/** The call button and the other contact details come from the server, which knows the settings. */
export function MobileMenu({ callButton, contact }: Record<"callButton" | "contact", React.ReactNode>) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  /** The menu belongs to the page it was opened on, so moving to another page closes it. */
  const isOpen = openOn === pathname;

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      buttonRef.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpenOn(null);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={wrapperRef}
      className="lg:hidden"
      onBlur={(event) => {
        // The menu covers the page, so it closes when the Tab key moves on to something behind it.
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpenOn(null);
      }}
    >
      <Button
        ref={buttonRef}
        type="button"
        variant="ghost"
        size="icon"
        className="max-md:size-12 [&_svg]:size-6 max-md:[&_svg]:size-7 [&_svg.lucide]:stroke-2"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        onClick={() => setOpenOn(isOpen ? null : pathname)}
      >
        {isOpen ? <X aria-hidden /> : <Menu aria-hidden />}
      </Button>
      {isOpen && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="menu-panel on-navy absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] md:max-h-[calc(100dvh-5rem)] overflow-y-auto bg-navy text-white shadow-raised"
        >
          <ul className="page-width divide-y divide-navy-line py-3">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  prefetch
                  href={item.href}
                  aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                  onClick={() => setOpenOn(null)}
                  className="flex min-h-12 items-center text-lg font-semibold transition-colors duration-150 [font-stretch:95%] active:text-sky aria-[current=page]:-mx-[min(0.875rem,4vw)] aria-[current=page]:my-1.5 aria-[current=page]:min-h-11 aria-[current=page]:rounded-control aria-[current=page]:bg-navy-line aria-[current=page]:px-[min(0.875rem,4vw)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {/* The quote button opens a window, so the menu steps out of the way. */}
            <li className="grid gap-3 py-5" onClick={() => setOpenOn(null)}>
              <QuoteButton size="lg" variant="inverse" className="w-full" />
              {callButton}
              {contact}
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
