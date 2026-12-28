"use client";

import { Pencil } from "lucide-react";
import { useState, useTransition } from "react";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { useNotice } from "@/components/admin/notice-area";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { useIsReady } from "@/components/shared/use-is-ready";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatWhen } from "@/lib/admin/dates";
import { deleteEnquiryNote, saveEnquiryNote } from "@/lib/admin/enquiry-actions";
import type { EnquiryNote } from "@/types/enquiry";

/** Notes for the owner alone, the newest first. Each one can be changed or deleted. */
export function EnquiryNotes({ enquiryId, notes }: { enquiryId: string; notes: EnquiryNote[] }) {
  const isReady = useIsReady();
  const setNotice = useNotice();
  const [draft, setDraft] = useState("");
  /** The note that is being changed. One at a time. */
  const [edited, setEdited] = useState<EnquiryNote | null>(null);
  /** The new note and a change to an old one are saved apart, so each button waits for its own. */
  const [isAdding, startAdding] = useTransition();
  const [isChanging, startChanging] = useTransition();
  const before = notes.find(({ id }) => id === edited?.id);
  const isEditDirty = Boolean(edited && before && edited.text !== before.text);

  function save(noteId: string | null, text: string) {
    const start = noteId ? startChanging : startAdding;
    start(async () => {
      const result = await saveEnquiryNote(enquiryId, noteId, text).catch(() => null);
      if (!result?.ok)
        return setNotice({ ok: false, text: result?.message ?? "The note was not saved. Try again." });
      // Words that were typed in the meantime stay.
      if (noteId) setEdited((now) => (now?.text === text ? null : now));
      else setDraft((now) => (now === text ? "" : now));
      setNotice({ ok: true, text: noteId ? "Your change to the note is saved." : "Your note is saved." });
    });
  }

  return (
    <>
      <UnsavedGuard isDirty={draft.trim() !== "" || isEditDirty} />
      <Textarea
        aria-label="New note"
        rows={2}
        maxLength={2000}
        disabled={!isReady}
        placeholder="Example: Wants a price for 500 LPH"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="min-h-20"
      />
      <Button
        type="button"
        size="sm"
        className="mt-2.5 px-5"
        disabled={!draft.trim()}
        isBusy={isAdding}
        onClick={() => save(null, draft)}
      >
        Save Note
      </Button>
      {notes.length === 0 ? (
        <p className="mt-4 border-t border-line pt-4 text-slate">No notes yet.</p>
      ) : (
        <ul aria-label="Saved notes" className="mt-4 divide-y divide-line border-t border-line">
          {notes.map((note) => (
            <li key={note.id} className="py-3 last:pb-0">
              {edited?.id === note.id ? (
                <>
                  <Textarea
                    autoFocus
                    aria-label="Change note"
                    rows={3}
                    maxLength={2000}
                    value={edited.text}
                    onChange={(event) => setEdited({ ...edited, text: event.target.value })}
                    className="min-h-20"
                  />
                  <div className="mt-2.5 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="px-5"
                      disabled={!edited.text.trim() || !isEditDirty}
                      isBusy={isChanging}
                      onClick={() => save(note.id, edited.text)}
                    >
                      Save changes
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setEdited(null)}>
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2">
                  <div className="min-w-0 grow">
                    <p className="wrap-anywhere whitespace-pre-line text-ink">{note.text}</p>
                    <p className="mt-1 text-sm text-slate">
                      {formatWhen(note.created_at)}
                      {note.updated_at !== note.created_at && " (edited)"}
                    </p>
                  </div>
                  <div className="-my-1.5 -mr-2 flex shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Edit note"
                      title="Edit note"
                      // Opening another note must not throw away what was typed in this one.
                      disabled={!isReady || isEditDirty}
                      onClick={() => setEdited(note)}
                    >
                      <Pencil aria-hidden />
                    </Button>
                    <DeleteDialog
                      isSmall
                      noun="note"
                      name="this note"
                      onDelete={deleteEnquiryNote.bind(null, note.id)}
                      onDeleted={() => setNotice({ ok: true, text: "The note is deleted." })}
                    />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
