"use client";

import { useEffect } from "react";
import { FormProvider, type FieldValues, type UseFormReturn } from "react-hook-form";
import { SaveBar, type SaveMessage } from "@/components/admin/save-bar";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { useIsReady } from "@/components/shared/use-is-ready";
import { discardUploads } from "@/lib/admin/pending-uploads";
import { cn } from "@/lib/utils";

export interface Saving<Output> {
  message: SaveMessage | null;
  onValid: (values: Output) => Promise<void>;
  onInvalid: () => void;
  /** A new item is saved, and its list is on the way. */
  isLeaving?: boolean;
}

interface ItemFormProps<Input extends FieldValues, Output> {
  form: UseFormReturn<Input, unknown, Output>;
  saving: Saving<Output>;
  /** Words on the save button. */
  label: string;
  /** Something that is not in the database yet. */
  isNew?: boolean;
  /** While a photo is being added, saving waits. */
  isBusy?: boolean;
  hasSwitch?: boolean;
  /** Where Cancel goes: the list of the item. Without it, Cancel puts back what was saved last. */
  listHref?: string;
  onCancel?: () => void;
  /** How visitors will see it. Beside the form on a large screen, below it on a small one. */
  preview?: React.ReactNode;
  children: React.ReactNode;
}

/** The frame of every form in the panel: fields, preview, save bar, and a question before leaving unsaved. */
export function ItemForm<Input extends FieldValues, Output>(props: ItemFormProps<Input, Output>) {
  const { form, saving, label, isNew = false, isBusy = false, hasSwitch = true, preview, children } = props;
  const isReady = useIsReady();
  useUploadCleanUp();
  const cancel = props.listHref
    ? { href: props.listHref }
    : {
        closes: Boolean(props.onCancel),
        onPress: () => {
          form.reset();
          discardUploads();
          props.onCancel?.();
        },
      };
  return (
    <FormProvider {...form}>
      <UnsavedGuard isDirty={form.formState.isDirty} />
      <form method="post" noValidate onSubmit={form.handleSubmit(saving.onValid, saving.onInvalid)}>
        {/* Locked until the saved words are in the boxes, or early typing would be mixed with them. */}
        <fieldset disabled={!isReady} className="contents">
          <div
            className={cn(
              "grid items-start gap-4 pb-4 md:gap-5 md:pb-5",
              preview && "xl:grid-cols-[minmax(0,13fr)_minmax(0,7fr)]",
            )}
          >
            <div className="min-w-0 space-y-3 md:space-y-4">{children}</div>
            {preview}
          </div>
          <SaveBar
            label={label}
            message={saving.message}
            isBusy={isBusy}
            isLeaving={saving.isLeaving}
            isNew={isNew}
            hasSwitch={hasSwitch}
            cancel={cancel}
          />
        </fieldset>
      </form>
    </FormProvider>
  );
}

/** Photos that were added and never saved do not stay behind in the storage. */
function useUploadCleanUp() {
  useEffect(() => {
    // A page the browser keeps for the Back button can still be saved later.
    const onHide = (event: PageTransitionEvent) => !event.persisted && discardUploads();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      discardUploads();
    };
  }, []);
}
