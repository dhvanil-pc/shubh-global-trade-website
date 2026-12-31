"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV } from "@/config/navigation";

export const isActivePath = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="ml-auto h-full shrink-0 whitespace-nowrap max-lg:hidden">
      <ul className="flex h-full items-center gap-6 pr-6 xl:gap-[min(2.25rem,2.82vw)] xl:pr-8">
        {MAIN_NAV.map((item) => (
          <li key={item.href} className="h-full">
            <Link
              prefetch
              href={item.href}
              aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
              className="group isolate flex h-full items-center text-[min(1.125rem,1.76vw)] font-semibold text-navy"
            >
              {/* The colour belongs to the words, so it shows only while the pointer is on them. The page you are
                  on is blue on a pale ground, which takes no room, so the names never move. */}
              <span className="relative transition-colors duration-150 before:pointer-events-none before:absolute before:-inset-x-2.5 before:-inset-y-1.5 before:-z-10 before:rounded-control group-aria-[current=page]:text-blue group-aria-[current=page]:before:bg-mist hover:text-blue xl:before:-inset-x-3.5 xl:before:-inset-y-2">
                {item.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
