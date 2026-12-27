"use client";

import { useState, useTransition } from "react";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { useIsReady } from "@/components/shared/use-is-ready";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveEnquiryNote } from "@/lib/admin/enquiry-actions";

/** Notes for the owner alone, for example "Call back on Monday". */
export function EnquiryNote({ id, note }: { id: string; note: string }) {
  const isReady = useIsReady();
  const [text, setText] = useState(note);
  const [saved, setSaved] = useState(note);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const isDirty = text !== saved;

  function save() {
    startTransition(async () => {
      const result = await saveEnquiryNote(id, text).catch(() => null);
      if (result?.ok) setSaved(text);
      setMessage(
        result?.ok
          ? { ok: true, text: "Your note is saved." }
          : { ok: false, text: result?.message ?? "The note was not saved. Try again." },
      );
    });
  }

  return (
    <div className="space-y-3">
      <UnsavedGuard isDirty={isDirty} />
      <Textarea
        aria-label="Your notes"
        rows={4}
        maxLength={2000}
        disabled={!isReady}
        placeholder="Example: Call back on Monday"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {message && !(message.ok && isDirty) && (
        <Alert role={message.ok ? "status" : "alert"} variant={message.ok ? "success" : "destructive"}>
          {message.text}
        </Alert>
      )}
      <Button type="button" variant="outline" disabled={!isDirty} isBusy={isPending} onClick={save}>
        {isPending ? "Saving..." : "Save note"}
      </Button>
    </div>
  );
}
