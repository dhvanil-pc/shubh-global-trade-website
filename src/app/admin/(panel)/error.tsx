"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-card bg-white p-6 md:p-9">
      <CircleAlert aria-hidden className="size-9 stroke-[1.5] text-error" />
      <h1 className="mt-4 text-title">This page could not be loaded</h1>
      <p className="mt-2 max-w-[60ch]">
        The database did not answer. Nothing was lost. Check your internet connection and try again.
      </p>
      <Button type="button" className="mt-6" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
