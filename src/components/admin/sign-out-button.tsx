"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/admin/auth-actions";

interface SignOutButtonProps {
  className?: string;
  /** White outline for the navy menu of a phone. */
  isOnDark?: boolean;
}

export function SignOutButton({ className, isOnDark }: SignOutButtonProps) {
  return (
    <form action={signOut} className={className}>
      <Button
        type="submit"
        data-sign-out=""
        variant={isOnDark ? "outline-inverse" : "outline"}
        size="sm"
        className="w-full"
      >
        <SignOutIcon />
        Sign out
      </Button>
    </form>
  );
}

/** Only the icon, beside the account in the menu of a computer. */
export function SignOutIconButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        data-sign-out=""
        aria-label="Sign out"
        data-tip="Sign out"
        data-tip-always="true"
        className="grid size-9.5 place-items-center rounded-control text-sky transition-colors duration-150 group-data-small/panel:w-12 hover:bg-navy-line hover:text-white [@media(max-height:50rem)]:h-8"
      >
        <SignOutIcon className="size-5 stroke-[1.75]" />
      </button>
    </form>
  );
}

/** Turns into the loader while signing out. Belongs inside the form. */
function SignOutIcon({ className }: { className?: string }) {
  const { pending } = useFormStatus();
  if (pending) return <LoaderCircle aria-hidden className={`${className ?? ""} motion-safe:animate-spin`} />;
  return <LogOut aria-hidden className={className} />;
}
