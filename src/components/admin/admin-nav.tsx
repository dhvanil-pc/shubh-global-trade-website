"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActivePath } from "@/components/layout/main-nav";
import { ADMIN_NAV } from "@/config/navigation";

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="mt-4 lg:mt-8">
      <ul className="flex gap-1 lg:flex-col">
        {ADMIN_NAV.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
              className="flex min-h-11 items-center rounded-control px-3 font-medium text-ink hover:bg-mist aria-[current=page]:bg-mist aria-[current=page]:text-blue"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
