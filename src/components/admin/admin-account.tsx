"use client";

import { usePathname } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";
import { SignOutIcon } from "@/components/admin/sign-out-button";
import { signOut } from "@/lib/admin/auth-actions";

export interface AccountProps {
  /** Empty until it is filled in under Admin Profile. */
  name: string;
  email: string;
}

interface AdminAccountProps extends AccountProps {
  hasSignOut?: boolean;
  onClick?: () => void;
}

/** Who is signed in, at the bottom of the menu. It opens Admin Profile. */
export function AdminAccount({ name, email, hasSignOut = true, onClick }: AdminAccountProps) {
  const isActive = usePathname() === ADMIN_ROUTES.profile;
  const shownName = name || "Admin";
  return (
    <div className="flex items-center gap-1 group-data-small/panel:lg:flex-col">
      <AdminLink
        href={ADMIN_ROUTES.profile}
        onClick={onClick}
        title="Admin Profile"
        aria-current={isActive ? "page" : undefined}
        className="group/link flex min-h-12 min-w-0 grow items-center gap-2.5 rounded-control px-2 text-white transition-colors duration-150 hover:bg-navy-line aria-[current=page]:bg-white aria-[current=page]:text-navy group-data-small/panel:lg:px-1"
      >
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-full bg-sky font-semibold text-navy"
        >
          {shownName.charAt(0).toUpperCase()}
        </span>
        <span className="sr-only">Admin Profile</span>
        <span className="min-w-0 leading-tight group-data-small/panel:lg:hidden">
          <span className="block truncate text-[0.9375rem] font-semibold">{shownName}</span>
          <span className="block truncate text-sm text-sky group-aria-[current=page]/link:text-slate">
            {email}
          </span>
        </span>
      </AdminLink>
      {hasSignOut && (
        <form action={signOut}>
          <button
            type="submit"
            data-sign-out=""
            aria-label="Sign out"
            title="Sign out"
            className="grid size-11 place-items-center rounded-control text-sky transition-colors duration-150 hover:bg-navy-line hover:text-white"
          >
            <SignOutIcon className="size-5 stroke-[1.75]" />
          </button>
        </form>
      )}
    </div>
  );
}
