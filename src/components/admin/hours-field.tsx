"use client";

import { useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { settingsSchema } from "@/schemas/site";
import { WEEK, type Weekday } from "@/types/site";

const USUAL = { opens: "09:30", closes: "18:00" };

interface DayErrors {
  message?: string;
  root?: { message?: string };
  opens?: { message?: string };
  closes?: { message?: string };
}

/** One row for each day: open or closed, and from when to when. */
export function HoursField() {
  const { control, setValue, formState } = useFormContext<z.input<typeof settingsSchema>>();
  const hours = useWatch({ control, name: "hours" });
  const errors = formState.errors.hours as Partial<Record<Weekday, DayErrors>> | undefined;
  const monday = hours.Monday;

  const change = (day: Weekday, value: typeof monday) =>
    setValue(`hours.${day}`, value, { shouldDirty: true, shouldValidate: Boolean(errors?.[day]) });

  return (
    <div>
      <ul className="max-w-2xl divide-y divide-line rounded-control border border-line">
        {WEEK.map((day) => {
          const times = hours[day];
          const error = errors?.[day];
          const problem =
            error?.message ?? error?.root?.message ?? error?.opens?.message ?? error?.closes?.message;
          return (
            <li key={day} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-3.5 py-1.5">
              <label className="flex min-h-11 w-44 cursor-pointer items-center gap-3">
                <Switch
                  checked={Boolean(times)}
                  onCheckedChange={(isOpen) => change(day, isOpen ? (monday ?? USUAL) : null)}
                  aria-label={`Open on ${day}`}
                  size="sm"
                />
                <span aria-hidden className="font-semibold text-navy">
                  {day}
                </span>
              </label>
              {times ? (
                <div className="flex items-center gap-2.5">
                  <Input
                    type="time"
                    aria-label={`${day}, opening time`}
                    aria-invalid={Boolean(problem)}
                    value={times.opens}
                    onChange={(event) => change(day, { ...times, opens: event.target.value })}
                    className="w-36 max-sm:w-28 max-sm:px-2.5 max-sm:[&::-webkit-calendar-picker-indicator]:hidden"
                  />
                  <span>to</span>
                  <Input
                    type="time"
                    aria-label={`${day}, closing time`}
                    aria-invalid={Boolean(problem)}
                    value={times.closes}
                    onChange={(event) => change(day, { ...times, closes: event.target.value })}
                    className="w-36 max-sm:w-28 max-sm:px-2.5 max-sm:[&::-webkit-calendar-picker-indicator]:hidden"
                  />
                </div>
              ) : (
                <p className="text-slate">Closed</p>
              )}
              {problem && <p className="w-full text-sm font-medium text-error">{problem}</p>}
            </li>
          );
        })}
      </ul>
      {monday && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 px-4"
          onClick={() => {
            for (const day of WEEK) if (day !== "Monday" && hours[day]) change(day, { ...monday });
          }}
        >
          Use Monday&apos;s times for all open days
        </Button>
      )}
    </div>
  );
}
