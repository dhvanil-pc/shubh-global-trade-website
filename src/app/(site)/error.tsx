"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";

export default function SiteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="on-navy bg-navy text-white">
      <div className="page-width py-16 md:py-28">
        <h1 className="text-h1">This page is temporarily unavailable</h1>
        <p className="mt-4 max-w-[52ch] text-lede text-sky">
          Please try again in a minute. You can also call us.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button type="button" variant="inverse" onClick={retry}>
            Try again
          </Button>
          <Button asChild variant="outline-inverse">
            <Link href={ROUTES.contact}>Contact us</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
