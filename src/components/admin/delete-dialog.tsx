"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { Alert } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/admin/result";

interface DeleteDialogProps {
  name: string;
  onDelete: () => Promise<ActionResult>;
}

/** Asks before deleting and names the item. Stays open and explains if the deletion fails. */
export function DeleteDialog({ name, onDelete }: DeleteDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await onDelete().catch(() => ({
        ok: false as const,
        message: "The item was not deleted. Try again.",
      }));
      if (result.ok) setIsOpen(false);
      else setProblem(result.message);
    });
  }

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        setProblem(null);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Delete ${name}`}
          className="text-error hover:text-error"
        >
          <Trash2 aria-hidden />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
        <AlertDialogDescription>
          This cannot be undone. To hide it from the website for now, unpublish it instead.
        </AlertDialogDescription>
        {problem && (
          <Alert variant="destructive" className="mt-4">
            {problem}
          </Alert>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <AlertDialogCancel asChild>
            <Button type="button" variant="outline">
              Keep it
            </Button>
          </AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={isPending} onClick={confirm}>
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
