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

/** Turns into the loader while signing out. Belongs inside the form. */
export function SignOutIcon({ className }: { className?: string }) {
  const { pending } = useFormStatus();
  if (pending) return <LoaderCircle aria-hidden className={`${className ?? ""} motion-safe:animate-spin`} />;
  return <LogOut aria-hidden className={className} />;
}
