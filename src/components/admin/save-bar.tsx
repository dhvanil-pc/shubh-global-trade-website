"use client";

import { CircleCheck, LoaderCircle, X } from "lucide-react";
import { Controller, useFormContext, type FieldErrors, type FieldValues } from "react-hook-form";
import { AdminLink } from "@/components/admin/admin-link";
import { useListHref } from "@/components/admin/back-link";
import { SignInLink } from "@/components/admin/sign-in-link";
import { StickyBar } from "@/components/admin/sticky-bar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export interface SaveMessage {
  ok: boolean;
  text: string;
  /** For boxes that are not filled in correctly: which ones still need attention. */
  describe?: (errors: FieldErrors<FieldValues>) => string;
}

interface SaveBarProps {
  /** Words on the button when it is ready. */
  label: string;
  message: SaveMessage | null;
  /** A photo is still being added. */
  isBusy: boolean;
  /** It is saved, and the next page is on the way. */
  isLeaving?: boolean;
  isNew: boolean;
  /** False on a form about something that cannot be hidden, such as the settings. */
  hasSwitch: boolean;
  /** Cancel goes back to this list, or puts everything back as it was. When it also closes the form, it can always be pressed. */
  cancel: { href: string } | { onPress: () => void; closes: boolean };
}

/** Always at the bottom of the screen: whether visitors can see the item, what is not saved yet, Cancel and Save. */
export function SaveBar(props: SaveBarProps) {
  const { label, message, isBusy, isLeaving = false, isNew, hasSwitch, cancel } = props;
  const { formState } = useFormContext<{ isPublished: boolean }>();
  const { isDirty, errors } = formState;
  const isSaving = formState.isSubmitting || isLeaving;
  // The list of mistakes gets shorter while they are corrected, and goes away with the last one.
  const isSolved = message?.describe && Object.keys(errors).length === 0;
  return (
    <StickyBar data-save-bar="">
      {message && !message.ok && !isSolved && (
        <Alert variant="destructive" className="mb-2.5 py-2.5">
          {message.describe?.(errors) ?? message.text}
          <SignInLink message={message.text} />
        </Alert>
      )}
      <div className="flex items-center gap-2 sm:gap-3">
        {hasSwitch ? (
          <Visibility message={message} isNew={isNew} isSaving={isSaving} />
        ) : (
          <div className="min-w-0 grow">
            <Status message={message} isSaving={isSaving} idle="Everything is saved" />
          </div>
        )}
        <CancelButton
          cancel={cancel}
          isDisabled={isSaving || (!("href" in cancel) && !cancel.closes && !isDirty)}
        />
        <Button type="submit" isBusy={isSaving || isBusy} className="max-sm:px-3.5">
          {isSaving ? "Saving..." : isBusy ? "Adding photo..." : <Label words={label} />}
        </Button>
      </div>
    </StickyBar>
  );
}

/** "Save changes" is "Save" on narrow phones, so the words beside the switch fit. Screen readers hear it whole. */
function Label({ words }: { words: string }) {
  const [verb, ...rest] = words.split(" ");
  return (
    <span>
      {verb}
      <span className="max-[24.375rem]:sr-only"> {rest.join(" ")}</span>
    </span>
  );
}

/** The switch, and in words what it means now and what saving will do. */
function Visibility({
  message,
  isNew,
  isSaving,
}: Pick<SaveBarProps, "message" | "isNew"> & { isSaving: boolean }) {
  const { control, formState } = useFormContext<{ isPublished: boolean }>();
  const isSwitched = Boolean(formState.dirtyFields.isPublished);
  return (
    <Controller
      control={control}
      name="isPublished"
      render={({ field: { value, onChange } }) => (
        <div className="flex min-w-0 grow items-center gap-2.5">
          <label className="flex min-h-11 shrink-0 cursor-pointer items-center">
            <Switch checked={value} onCheckedChange={onChange} aria-label="Show on the website" size="sm" />
          </label>
          <div className="min-w-0 leading-tight sm:flex sm:items-baseline sm:gap-2.5">
            <p
              aria-hidden
              className={cn("font-semibold whitespace-nowrap", value ? "text-blue" : "text-slate")}
            >
              {value ? "On website" : "Hidden"}
            </p>
            <Status
              message={message}
              isSaving={isSaving}
              unsaved={
                isSwitched
                  ? value
                    ? "Visitors see it after you save"
                    : "Visitors see it until you save"
                  : undefined
              }
              idle={isNew ? "Not added yet" : value ? "Visitors can see it" : "Only you can see it"}
            />
          </div>
        </div>
      )}
    />
  );
}

interface StatusProps {
  message: SaveMessage | null;
  isSaving: boolean;
  /** While something is changed. */
  unsaved?: string;
  /** While nothing is. */
  idle: string;
}

/** Saving, saved, not saved: always in the same place, in words. */
function Status({ message, isSaving, unsaved = "Unsaved changes", idle }: StatusProps) {
  const { isDirty } = useFormContext().formState;
  const isSaved = message?.ok && !isDirty;
  return (
    <p role="status" className="flex min-w-0 items-center gap-1.5 text-[0.9375rem] text-slate max-sm:text-sm">
      {isSaving ? (
        <>
          <LoaderCircle aria-hidden className="size-4 shrink-0 motion-safe:animate-spin" />
          Saving...
        </>
      ) : isDirty ? (
        <>
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-orange max-sm:hidden" />
          <span className="max-sm:hidden">{unsaved}</span>
          <span className="sm:hidden">Not saved yet</span>
        </>
      ) : isSaved ? (
        <>
          <CircleCheck aria-hidden className="size-4.5 shrink-0 text-green max-sm:hidden" />
          <span className="max-sm:hidden">{message.text}</span>
          <span className="sm:hidden">Saved</span>
        </>
      ) : (
        <span className="truncate">{idle}</span>
      )}
    </p>
  );
}

function CancelButton({ cancel, isDisabled }: { cancel: SaveBarProps["cancel"]; isDisabled: boolean }) {
  const words = (
    <>
      <X aria-hidden className="sm:hidden" />
      <span className="max-sm:sr-only">Cancel</span>
    </>
  );
  const look = "max-sm:w-11 max-sm:px-0 sm:px-5";
  if ("href" in cancel) return <CancelLink href={cancel.href} className={look} words={words} />;
  return (
    // The question about unsaved words comes first, as it does for a link.
    <Button
      type="button"
      variant="outline"
      data-leave=""
      disabled={isDisabled}
      onClick={cancel.onPress}
      className={look}
    >
      {words}
    </Button>
  );
}

function CancelLink({ href, className, words }: { href: string; className: string; words: React.ReactNode }) {
  return (
    <Button asChild variant="outline" className={className}>
      <AdminLink href={useListHref(href)}>{words}</AdminLink>
    </Button>
  );
}
