"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export interface SaveMessage {
  ok: boolean;
  text: string;
}

export function SaveBar({ message, isBusy }: { message: SaveMessage | null; isBusy: boolean }) {
  const { control, formState } = useFormContext<{ isPublished: boolean }>();
  return (
    <div className="sticky bottom-0 -mx-5 border-t border-line bg-white px-5 py-4 md:mx-0 md:rounded-t-card md:border-x">
      {message && (
        <Alert
          role={message.ok ? "status" : "alert"}
          variant={message.ok ? "success" : "destructive"}
          className="mb-3"
        >
          {message.text}
        </Alert>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Controller
          control={control}
          name="isPublished"
          render={({ field }) => (
            <div className="flex items-center gap-3">
              <Switch id="isPublished" checked={field.value} onCheckedChange={field.onChange} />
              <Label htmlFor="isPublished">
                {field.value ? "Published on the website" : "Draft, hidden from visitors"}
              </Label>
            </div>
          )}
        />
        <Button type="submit" disabled={formState.isSubmitting || isBusy}>
          {formState.isSubmitting ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}
