"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useRemoved } from "@/components/admin/use-removed";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ProductValues } from "@/schemas/catalog";

const removeClasses = "text-error hover:text-error";
const errorClasses = "mt-1 text-sm font-medium text-error";
/** As in the rules of the form (src/schemas/catalog.ts). */
const MAX_QUESTIONS = 10;

/** Optional rows of the size guide: a size, and who it suits. */
export function CapacityOptionsField() {
  const { control, register, formState } = useFormContext<ProductValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "capacityOptions" });

  return (
    <div className="space-y-2.5">
      <p className="font-medium">Sizes you offer, and who each one suits</p>
      <ul className="space-y-3 empty:hidden">
        {fields.map((field, index) => {
          const error = formState.errors.capacityOptions?.[index];
          return (
            <li key={field.id}>
              <div className="grid grid-cols-[minmax(0,1fr)_2.75rem] items-center gap-2 sm:grid-cols-[1fr_2fr_2.75rem] sm:gap-3">
                <Input
                  aria-label={`Size ${index + 1}`}
                  aria-invalid={Boolean(error?.size)}
                  placeholder="Example: 250 LPH"
                  {...register(`capacityOptions.${index}.size`)}
                />
                <Input
                  aria-label={`Who size ${index + 1} suits`}
                  aria-invalid={Boolean(error?.suits)}
                  placeholder="Example: Small hotel"
                  className="max-sm:col-start-1 max-sm:row-start-2"
                  {...register(`capacityOptions.${index}.suits`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={removeClasses}
                  aria-label={`Remove size ${index + 1}`}
                  onClick={() => remove(index)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
              {error && <p className={errorClasses}>{error.size?.message ?? error.suits?.message}</p>}
            </li>
          );
        })}
      </ul>
      <Button type="button" variant="outline" size="sm" onClick={() => append({ size: "", suits: "" })}>
        <Plus aria-hidden />
        Add a size
      </Button>
    </div>
  );
}

/** Questions and answers on the page of this product only. */
export function QuestionsField() {
  const { control, register, formState, getValues } = useFormContext<ProductValues>();
  const { fields, append, insert, remove } = useFieldArray({ control, name: "faqs" });
  const [removed, setRemoved] = useRemoved<{ item: ProductValues["faqs"][number]; index: number }>();

  return (
    <div className="space-y-4">
      <ul className="space-y-5 empty:hidden">
        {fields.map((field, index) => {
          const error = formState.errors.faqs?.[index];
          return (
            <li key={field.id} className="space-y-3 border-b border-line pb-5">
              <Field
                id={`product-question-${index}`}
                label={`Question ${index + 1}`}
                error={error?.question?.message}
                isRequired
              >
                {(own) => (
                  <Input
                    {...own}
                    placeholder="Example: Can it be fitted under the kitchen counter?"
                    {...register(`faqs.${index}.question`)}
                  />
                )}
              </Field>
              <Field
                id={`product-answer-${index}`}
                label={`Answer ${index + 1}`}
                hint={
                  index === 0
                    ? "Start with the short answer, then an empty line, then the details."
                    : undefined
                }
                error={error?.answer?.message}
                isRequired
              >
                {(own) => <Textarea {...own} rows={3} {...register(`faqs.${index}.answer`)} />}
              </Field>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={removeClasses}
                onClick={() => {
                  // The words as they are in the boxes now, not as they were when the form opened.
                  setRemoved({ item: { ...getValues(`faqs.${index}`) }, index });
                  remove(index);
                }}
              >
                <Trash2 aria-hidden />
                Remove question {index + 1}
              </Button>
            </li>
          );
        })}
      </ul>
      {removed && fields.length < MAX_QUESTIONS && (
        <p role="status" className="flex flex-wrap items-center gap-x-3 text-slate">
          The question was removed.
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              insert(removed.index, removed.item);
              setRemoved(null);
            }}
          >
            Undo
          </Button>
        </p>
      )}
      {fields.length < MAX_QUESTIONS && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ question: "", answer: "" })}
        >
          <Plus aria-hidden />
          Add a question
        </Button>
      )}
    </div>
  );
}
