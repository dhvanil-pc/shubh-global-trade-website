"use client";

import { AlarmClock, CalendarClock } from "lucide-react";
import { useState, useTransition } from "react";
import { useNotice } from "@/components/admin/notice-area";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { useIsReady } from "@/components/shared/use-is-ready";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatWhen, fromFields, toFields } from "@/lib/admin/dates";
import { removeFollowUp, setFollowUp } from "@/lib/admin/enquiry-actions";
import type { ActionResult } from "@/lib/admin/result";
import { cn } from "@/lib/utils";

interface FollowUpProps {
  id: string;
  /** Null when none is set. */
  at: string | null;
  note: string;
  isOverdue: boolean;
  /** Today in India, as 2026-12-31. */
  today: string;
}

/** When to talk to this person again. The times are Indian time, wherever the owner is. */
export function FollowUp({ id, at, note, isOverdue, today }: FollowUpProps) {
  const isReady = useIsReady();
  const setNotice = useNotice();
  const first = { ...(at ? toFields(at) : { date: "", time: "10:00" }), note };
  const [isEditing, setIsEditing] = useState(false);
  const [values, setValues] = useState(first);
  const [problem, setProblem] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const isOpen = !at || isEditing;
  const isDirty =
    isOpen && (values.date !== first.date || values.time !== first.time || values.note !== first.note);

  function run(action: () => Promise<ActionResult>, text: string, undo?: () => void) {
    startTransition(async () => {
      const result = await action().catch(() => null);
      if (result?.ok) setIsEditing(false);
      setNotice(
        result?.ok
          ? { ok: true, text, undo }
          : { ok: false, text: result?.message ?? "The follow-up was not saved. Try again." },
      );
    });
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    const moment = fromFields(values.date, values.time);
    if (!moment) return setProblem("Choose a date and a time.");
    // Only the note may change on a follow-up whose time has passed.
    const isSameTime = values.date === first.date && values.time === first.time;
    if (!isSameTime && new Date(moment) <= new Date())
      return setProblem("This time has passed. Choose a later one.");
    setProblem(undefined);
    run(() => setFollowUp(id, moment, values.note), `Follow-up saved: ${formatWhen(moment)}.`);
  }

  if (at && !isEditing)
    return (
      <>
        <div
          className={cn("flex gap-3 rounded-control p-3.5", isOverdue ? "bg-error-soft" : "bg-purple-soft")}
        >
          {isOverdue ? (
            <AlarmClock aria-hidden className="mt-0.5 size-5 shrink-0 stroke-[1.75] text-error" />
          ) : (
            <CalendarClock aria-hidden className="mt-0.5 size-5 shrink-0 stroke-[1.75] text-purple" />
          )}
          <div className="min-w-0">
            <p className={cn("figures font-semibold", isOverdue ? "text-error" : "text-purple")}>
              {isOverdue && "Overdue: "}
              {formatWhen(at)}
            </p>
            {note && <p className="mt-0.5 wrap-anywhere whitespace-pre-line text-ink">{note}</p>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="px-4"
            onClick={() => {
              setValues(first);
              setIsEditing(true);
            }}
          >
            Reschedule
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            isBusy={isPending}
            onClick={() =>
              run(
                () => removeFollowUp(id),
                "The follow-up is removed.",
                () => run(() => setFollowUp(id, at, note), "The follow-up is back."),
              )
            }
          >
            Remove
          </Button>
        </div>
      </>
    );

  return (
    <form noValidate onSubmit={save} className="space-y-3">
      <UnsavedGuard isDirty={isDirty} />
      <div className="grid grid-cols-[3fr_2fr] gap-3">
        <Field id="follow-up-date" label="Date">
          {(control) => (
            <Input
              {...control}
              type="date"
              min={today}
              disabled={!isReady}
              aria-invalid={Boolean(problem)}
              aria-describedby={problem ? "follow-up-problem" : undefined}
              value={values.date}
              onChange={(event) => setValues({ ...values, date: event.target.value })}
              className="h-11"
            />
          )}
        </Field>
        <Field id="follow-up-time" label="Time">
          {(control) => (
            <Input
              {...control}
              type="time"
              disabled={!isReady}
              value={values.time}
              onChange={(event) => setValues({ ...values, time: event.target.value })}
              className="h-11"
            />
          )}
        </Field>
      </div>
      {problem && (
        <p id="follow-up-problem" role="alert" className="text-sm font-medium text-error">
          {problem}
        </p>
      )}
      <Field id="follow-up-note" label="Note (optional)">
        {(control) => (
          <Input
            {...control}
            maxLength={500}
            disabled={!isReady}
            placeholder="Example: Ask about the site visit"
            value={values.note}
            onChange={(event) => setValues({ ...values, note: event.target.value })}
            className="h-11"
          />
        )}
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="px-4"
          disabled={!isDirty}
          isBusy={isPending}
        >
          {at ? "Save Follow-up" : "Schedule Follow-up"}
        </Button>
        {at && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setProblem(undefined);
              setIsEditing(false);
            }}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
