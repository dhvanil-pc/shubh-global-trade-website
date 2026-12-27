"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useRef, useState } from "react";
import { isActivePath } from "@/components/layout/main-nav";
import { ADMIN_ROUTES } from "@/config/admin";
import { readNewEnquiries } from "@/lib/admin/enquiry-actions";

const NewEnquiriesContext = createContext(0);

/** The number beside Enquiries in the menu. */
export const useNewEnquiries = () => use(NewEnquiriesContext);

interface NewEnquiriesProps {
  /** A new object every time the server draws the menu: after a change, or when a page asks for everything again. */
  fromServer: { count: number };
  children: React.ReactNode;
}

/**
 * The menu stays in place while pages change, so its number would stay as it was read first. The number, and
 * nothing else, is read again on opening a page and on coming back to the tab, when it is older than a minute (15
 * seconds on the pages that are about enquiries). Asking for the whole page again would read that page twice, and
 * every page that was loaded ahead. Never while a form with a save bar is open.
 */
export function NewEnquiries({ fromServer, children }: NewEnquiriesProps) {
  const pathname = usePathname();
  const readAt = useRef(0);
  const [later, setLater] = useState({ after: fromServer, count: fromServer.count });

  useEffect(() => {
    readAt.current = Date.now();
  }, [fromServer]);

  useEffect(() => {
    const isAboutEnquiries = pathname === ADMIN_ROUTES.home || isActivePath(pathname, ADMIN_ROUTES.enquiries);
    async function readIfOld() {
      const isOld = Date.now() - readAt.current > (isAboutEnquiries ? 15_000 : 60_000);
      if (!isOld || document.visibilityState !== "visible" || document.querySelector("[data-save-bar]"))
        return;
      readAt.current = Date.now();
      // Without a connection the last number stays, and the next page asks again.
      const count = await readNewEnquiries().catch(() => null);
      if (count !== null) setLater({ after: fromServer, count });
    }
    void readIfOld();
    // These pages have KeepFresh, which asks for everything again on coming back.
    if (isAboutEnquiries) return;
    window.addEventListener("focus", readIfOld);
    document.addEventListener("visibilitychange", readIfOld);
    return () => {
      window.removeEventListener("focus", readIfOld);
      document.removeEventListener("visibilitychange", readIfOld);
    };
  }, [pathname, fromServer]);

  /* What the server sent last wins over a number that was read before it. */
  return (
    <NewEnquiriesContext value={later.after === fromServer ? later.count : fromServer.count}>
      {children}
    </NewEnquiriesContext>
  );
}
