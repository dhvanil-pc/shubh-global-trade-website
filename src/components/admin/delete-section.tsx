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
  "Deleting cannot be undone. To take it off the website for a while, hide it with the switch and save.";

/** Last on the page and away from the save button, so nobody deletes something by accident. */
export function DeleteSection({ noun, name, hint = HIDE_INSTEAD, onDelete }: DeleteSectionProps) {
  return (
    <section
      aria-labelledby="delete-heading"
      className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line pt-5"
    >
      <div className="min-w-0 flex-1 basis-72">
        <h2 id="delete-heading" className="text-lg">
          Delete this {noun}
        </h2>
        <p className="mt-0.5 max-w-[75ch] text-slate">{hint}</p>
      </div>
      <DeleteDialog noun={noun} name={name} onDelete={onDelete} />
    </section>
  );
}
