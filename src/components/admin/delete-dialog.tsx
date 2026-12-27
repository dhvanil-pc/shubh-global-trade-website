"use client";

import { Trash2 } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useId, useRef, useState, useTransition } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/admin/result";
import { cn } from "@/lib/utils";

interface DeleteDialogProps {
  /** "product", "service" or "category". */
  noun: string;
  name: string;
  onDelete: () => Promise<ActionResult>;
  onDeleted?: () => void;
  /** Only the icon, in a row that has little room. */
  isSmall?: boolean;
}

/** Asks before deleting and names the item. Stays open and explains if the deletion fails. */
export function DeleteDialog({ noun, name, onDelete, onDeleted, isSmall = false }: DeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [problem, setProblem] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const close = () => dialogRef.current?.close();

  function confirm() {
    startTransition(async () => {
      try {
        const result = await onDelete();
        if (!result.ok) return setProblem(result.message);
        close();
        onDeleted?.();
      } catch (error) {
        // An item with its own page opens the list after deleting, and Next.js does that by throwing.
        unstable_rethrow(error);
        setProblem(`The ${noun} was not deleted. Check your connection and try again.`);
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant={isSmall ? "ghost" : "outline"}
        size={isSmall ? "icon" : "default"}
        aria-label={isSmall ? `Delete ${noun}` : undefined}
        title={isSmall ? `Delete ${noun}` : undefined}
        className={cn("text-error hover:bg-error-soft hover:text-error", !isSmall && "border-error")}
        onClick={() => dialogRef.current?.showModal()}
      >
        <Trash2 aria-hidden />
        {!isSmall && `Delete ${noun}`}
      </Button>
      <dialog
        ref={dialogRef}
        role="alertdialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        onClose={() => setProblem(null)}
        className="m-auto w-[calc(100%-2.5rem)] max-w-md rounded-card bg-white p-6 text-ink shadow-raised backdrop:bg-deep/60"
      >
        <h2 id={`${id}-title`} className="text-h3 wrap-anywhere">
          Delete {name}?
        </h2>
        <p id={`${id}-text`} className="mt-2 text-slate">
          It will be gone for good. This cannot be undone.
        </p>
        {problem && (
          <Alert variant="destructive" className="mt-4">
            {problem}
          </Alert>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" onClick={close}>
            Keep it
          </Button>
          <Button type="button" variant="destructive" isBusy={isPending} onClick={confirm}>
            {isPending ? "Deleting..." : "Yes, delete it"}
          </Button>
        </div>
      </dialog>
    </>
  );
}
