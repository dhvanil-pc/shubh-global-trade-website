"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Alert variant="destructive" className="p-6">
      <h1 className="text-h3">This page could not be loaded</h1>
      <p className="mt-2 text-ink">The database did not answer. Check your connection and try again.</p>
      <Button type="button" variant="outline" className="mt-4" onClick={reset}>
        Try again
      </Button>
    </Alert>
  );
}
