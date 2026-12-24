"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV } from "@/config/navigation";

export const isActivePath = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="ml-auto h-full max-lg:hidden">
      <ul className="flex h-full items-center gap-6 pr-6 xl:gap-[min(2.25rem,2.82vw)] xl:pr-8">
        {MAIN_NAV.map((item) => (
          <li key={item.href} className="h-full">
            <Link
              href={item.href}
              aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
              className="relative flex h-full items-center text-[min(1.125rem,1.76vw)] font-semibold text-navy after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-blue after:transition-transform after:duration-200 hover:after:scale-x-100 aria-[current=page]:text-blue aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
