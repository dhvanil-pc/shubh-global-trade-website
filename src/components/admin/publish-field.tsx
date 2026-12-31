"use client";

import { CalendarClock } from "lucide-react";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormSection } from "@/components/admin/form-section";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatWhen, fromFields, toFields } from "@/lib/admin/dates";
import { STATE_WORDS } from "@/lib/blog/state";
import type { PostValues } from "@/schemas/blog";
import type { PostState } from "@/types/blog";

const CHOICES: { state: PostState; text: string }[] = [
  { state: "draft", text: "Only you can see it. Keep writing and save as often as you like." },
  { state: "live", text: "Visitors can read it as soon as you save." },
  { state: "scheduled", text: "It goes live by itself on the day and time you choose." },
];

/** Tomorrow at 9 in the morning, Indian time. */
const tomorrow = () => ({
  date: toFields(new Date(Date.now() + 86_400_000).toISOString()).date,
  time: "09:00",
});

/** Draft, live, or live from a date. All times are Indian time, wherever the owner is. */
export function PublishField({ state: saved }: { state: PostState }) {
  const { control, setValue, formState } = useFormContext<PostValues>();
  const publishAt = useWatch({ control, name: "publishAt" });
  const isPublished = useWatch({ control, name: "isPublished" });
  const [chosen, setChosen] = useState<PostState>(saved);
  /** The date it had when the form opened. A live post that stays live keeps it. */
  const [first] = useState(publishAt);
  const [moment, setMoment] = useState(() =>
    publishAt && saved !== "live" ? toFields(publishAt) : tomorrow(),
  );
  const error = formState.errors.publishAt?.message;
  const put = (values: Pick<PostValues, "isPublished" | "publishAt">) => {
    setValue("isPublished", values.isPublished, { shouldDirty: true });
    setValue("publishAt", values.publishAt, { shouldDirty: true, shouldValidate: Boolean(error) });
  };

  function choose(state: PostState) {
    setChosen(state);
    if (state === "draft") put({ isPublished: false, publishAt: first });
    if (state === "live") put({ isPublished: true, publishAt: saved === "live" ? first : null });
    if (state === "scheduled") schedule(moment);
  }

  function schedule(next: { date: string; time: string }) {
    setMoment(next);
    // Not a date yet: the rules of the form then say what is missing.
    put({ isPublished: true, publishAt: fromFields(next.date, next.time) ?? "" });
  }

  return (
    <FormSection title="Draft or Live" icon={CalendarClock}>
      <fieldset className="grid gap-2 sm:grid-cols-3">
        <legend className="sr-only">Draft or live</legend>
        {CHOICES.map(({ state, text }) => (
          <label
            key={state}
            className="flex cursor-pointer items-start gap-3 rounded-control border border-line p-3 transition-colors duration-150 hover:border-blue has-checked:border-blue has-checked:bg-blue-soft"
          >
            <input
              type="radio"
              name="state"
              checked={chosen === state}
              onChange={() => choose(state)}
              className="mt-0.5 size-5 shrink-0 accent-blue"
            />
            <span>
              <span className="block font-semibold text-navy">{STATE_WORDS[state]}</span>
              <span className="mt-0.5 block text-sm leading-snug text-slate">{text}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {chosen === "scheduled" && isPublished && (
        <div className="grid max-w-md grid-cols-[4fr_3fr] gap-3">
          <Field id="publish-date" label="Date" error={error}>
            {(field) => (
              <Input
                {...field}
                type="date"
                value={moment.date}
                onChange={(event) => schedule({ ...moment, date: event.target.value })}
              />
            )}
          </Field>
          <Field id="publish-time" label="Time">
            {(field) => (
              <Input
                {...field}
                type="time"
                value={moment.time}
                onChange={(event) => schedule({ ...moment, time: event.target.value })}
              />
            )}
          </Field>
        </div>
      )}
      {saved === "live" && chosen === "live" && first && (
        <p className="text-slate">Live since {formatWhen(first)}.</p>
      )}
    </FormSection>
  );
}
