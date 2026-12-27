"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export interface SaveMessage {
  ok: boolean;
  text: string;
}

interface SaveBarProps {
  /** Words on the button when it is ready. */
  label: string;
  message: SaveMessage | null;
  isBusy: boolean;
  /** False on a form about something that cannot be hidden, such as the settings. */
  hasSwitch: boolean;
}

/** Always at the bottom of the screen: whether visitors can see the item, and the one button that saves. */
export function SaveBar({ label, message, isBusy, hasSwitch }: SaveBarProps) {
  const { control, formState } = useFormContext<{ isPublished: boolean }>();
  const { isDirty, isSubmitting } = formState;
  return (
    <div
      data-save-bar=""
      className="sticky bottom-0 z-20 -mx-5 border-t border-line bg-white px-5 py-3 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))] md:mx-0 md:rounded-t-card md:border-x md:px-7"
    >
      {message && (!message.ok || !isDirty) && (
        <Alert
          role={message.ok ? "status" : "alert"}
          variant={message.ok ? "success" : "destructive"}
          className="mb-3"
        >
          {message.text}
        </Alert>
      )}
      {/* The switch looks finished as soon as it moves, so a phone says it too. */}
      {isDirty && !isSubmitting && <p className="mb-1.5 text-sm text-slate md:hidden">Not saved yet</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 max-[359px]:gap-x-2">
        {hasSwitch && (
          <Controller
            control={control}
            name="isPublished"
            render={({ field }) => (
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 max-[359px]:gap-2">
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Show on the website"
                />
                <span aria-hidden>
                  <span className={cn("font-semibold", field.value ? "text-blue" : "text-slate")}>
                    {field.value ? "On website" : "Hidden"}
                  </span>
                  <span className="text-slate max-md:hidden">
                    {field.value ? ": visitors can see it" : ": only you can see it"}
                  </span>
                </span>
              </label>
            )}
          />
        )}
        <div className="ml-auto flex items-center gap-4 max-md:grow max-md:justify-end">
          {isDirty && !isSubmitting && <p className="text-slate max-md:hidden">You have unsaved changes</p>}
          <Button
            type="submit"
            isBusy={isSubmitting || isBusy}
            className="max-[359px]:px-3 min-[360px]:max-md:px-5"
          >
            {isSubmitting ? "Saving..." : isBusy ? "Adding photo..." : label}
          </Button>
        </div>
      </div>
    </div>
  );
}
