"use client";

import { DeleteDialog } from "@/components/admin/delete-dialog";
import type { ActionResult } from "@/lib/admin/result";

interface DeleteSectionProps {
  /** "product", "enquiry". */
  noun: string;
  name: string;
  /** What to do instead, or what is lost. */
  hint?: string;
  onDelete: () => Promise<ActionResult>;
}

const HIDE_INSTEAD =
  "To take it off the website for a while, turn off the switch above and save. Delete it only if you will never need it again.";

/** Last on the page and away from the save button, so nobody deletes something by accident. */
export function DeleteSection({ noun, name, hint = HIDE_INSTEAD, onDelete }: DeleteSectionProps) {
  return (
    <section aria-labelledby="delete-heading" className="mt-10 border-t border-control pt-6">
      <h2 id="delete-heading" className="text-h3">
        Delete this {noun}
      </h2>
      <p className="mt-1 mb-4 max-w-[60ch]">{hint}</p>
      <DeleteDialog noun={noun} name={name} onDelete={onDelete} />
    </section>
  );
}
