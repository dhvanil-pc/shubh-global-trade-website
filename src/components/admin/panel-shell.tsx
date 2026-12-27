"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState } from "react";
import { ADMIN_ROUTES, MENU_COOKIE } from "@/config/admin";

interface PanelShellProps {
  /** How the owner left the menu last time, from the cookie, so the page never jumps on loading. */
  startsSmall: boolean;
  /** The logo and the menu, on navy. */
  header: React.ReactNode;
  children: React.ReactNode;
}

/** The menu beside the page. Computers can make the menu small, so that only the icons are left. */
export function PanelShell({ startsSmall, header, children }: PanelShellProps) {
  const [isSmall, setIsSmall] = useState(startsSmall);
  const Icon = isSmall ? PanelLeftOpen : PanelLeftClose;

  function toggle() {
    setIsSmall(!isSmall);
    document.cookie = `${MENU_COOKIE}=${isSmall ? "" : "small"}; path=${ADMIN_ROUTES.home}; max-age=31536000; samesite=lax`;
  }

  return (
    <div
      data-small={isSmall ? "" : undefined}
      className="group/panel [--menu:15.625rem] data-small:[--menu:4.5rem] lg:grid lg:min-h-dvh lg:grid-cols-[var(--menu)_minmax(0,1fr)] lg:transition-[grid-template-columns] lg:duration-200 motion-reduce:transition-none"
    >
      <header className="on-navy side-menu bg-navy text-white lg:sticky lg:top-0 lg:z-30 lg:flex lg:h-dvh lg:min-w-0 lg:flex-col">
        {header}
        {/* A small round button on the edge of the menu, level with the line under the logo. The space around it
            can be pressed too. */}
        <button
          type="button"
          aria-expanded={!isSmall}
          aria-label={isSmall ? "Open the menu" : "Make the menu small"}
          onClick={toggle}
          className="absolute top-(--brand) right-0 grid size-7 translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-blue outline-blue! transition-colors duration-150 before:absolute before:-inset-2 hover:border-blue hover:bg-blue hover:text-white max-lg:hidden"
        >
          <Icon aria-hidden className="size-4 stroke-[1.75]" />
        </button>
      </header>
      {children}
    </div>
  );
}
