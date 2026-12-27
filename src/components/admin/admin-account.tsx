"use client";

import { usePathname } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";

export interface AccountProps {
  /** Empty until it is filled in under Admin Profile. */
  name: string;
  email: string;
}

/** Who is signed in, at the bottom of the menu. It opens Admin Profile. */
export function AdminAccount({ name, email, onClick }: AccountProps & { onClick?: () => void }) {
  const isActive = usePathname() === ADMIN_ROUTES.profile;
  const shownName = name || "Admin";
  return (
    <AdminLink
      href={ADMIN_ROUTES.profile}
      onClick={onClick}
      title={email}
      data-tip="Admin Profile"
      aria-current={isActive ? "page" : undefined}
      className="group/link flex min-h-11 min-w-0 grow items-center gap-2.5 rounded-control px-2 text-white transition-colors duration-150 group-data-small/panel:lg:px-2 hover:bg-navy-line aria-[current=page]:bg-white aria-[current=page]:text-navy"
    >
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full bg-sky font-semibold text-navy"
      >
        {shownName.charAt(0).toUpperCase()}
      </span>
      <span className="min-w-0 leading-tight group-data-small/panel:lg:sr-only">
        <span className="block truncate text-[0.9375rem] font-semibold">{shownName}</span>
        <span className="block truncate text-sm text-sky group-aria-[current=page]/link:text-slate">
          Admin Profile
        </span>
      </span>
    </AdminLink>
  );
}
