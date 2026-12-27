"use client";

import { FormProvider, type FieldErrors, type FieldValues, type UseFormReturn } from "react-hook-form";
import { SaveBar, type SaveMessage } from "@/components/admin/save-bar";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { useIsReady } from "@/components/shared/use-is-ready";
import { cn } from "@/lib/utils";

interface ItemFormProps<Input extends FieldValues, Output> {
  form: UseFormReturn<Input, unknown, Output>;
  saving: {
    message: SaveMessage | null;
    onValid: (values: Output) => Promise<void>;
    onInvalid: (errors: FieldErrors<FieldValues>) => void;
  };
  /** Words on the save button. */
  label: string;
  /** While a photo is being added, saving waits. */
  isBusy?: boolean;
  hasSwitch?: boolean;
  /** False while there is nothing on screen that could be saved. */
  hasSaveBar?: boolean;
  /** How visitors will see it. Beside the form on a large screen. */
  preview?: React.ReactNode;
  children: React.ReactNode;
}

/** The frame of every form in the panel: fields, preview, save bar, and a question before leaving unsaved. */
export function ItemForm<Input extends FieldValues, Output>({
  form,
  saving,
  label,
  isBusy = false,
  hasSwitch = true,
  hasSaveBar = true,
  preview,
  children,
}: ItemFormProps<Input, Output>) {
  const isReady = useIsReady();
  return (
    <FormProvider {...form}>
      <UnsavedGuard isDirty={form.formState.isDirty} />
      <form method="post" noValidate onSubmit={form.handleSubmit(saving.onValid, saving.onInvalid)}>
        {/* Locked until the saved words are in the boxes, or early typing would be mixed with them. */}
        <fieldset disabled={!isReady} className="contents">
          <div className={cn("grid items-start gap-5 pb-5", preview && "xl:grid-cols-[minmax(0,1fr)_21rem]")}>
            <div className="min-w-0 space-y-5">{children}</div>
            {/* A preview taller than the screen scrolls by itself, so its end is never behind the save bar. */}
            {preview && (
              <div className="xl:sticky xl:top-9 xl:max-h-[calc(100dvh-8.5rem)] xl:overflow-y-auto xl:rounded-card">
                {preview}
              </div>
            )}
          </div>
          {hasSaveBar && (
            <SaveBar label={label} message={saving.message} isBusy={isBusy} hasSwitch={hasSwitch} />
          )}
        </fieldset>
      </form>
    </FormProvider>
  );
}
