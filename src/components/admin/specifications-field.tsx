"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductValues } from "@/schemas/catalog";

export function SpecificationsField() {
  const { control, register, formState } = useFormContext<ProductValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "specifications" });
  const errors = formState.errors.specifications;

  return (
    <div className="space-y-4">
      {fields.length > 0 && (
        <div>
          <div
            aria-hidden
            className="mb-1.5 grid grid-cols-[1fr_1fr_2.75rem] gap-3 font-medium text-ink max-sm:hidden"
          >
            <span>Detail</span>
            <span>Value</span>
          </div>
          <ul className="space-y-2.5 max-sm:space-y-4">
            {fields.map((field, index) => {
              const rowError = errors?.[index]?.label?.message ?? errors?.[index]?.value?.message;
              const errorId = rowError ? `spec-error-${index}` : undefined;
              return (
                <li key={field.id} className="max-sm:border-b max-sm:border-line max-sm:pb-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_2.75rem] items-center gap-2 sm:grid-cols-[1fr_1fr_2.75rem] sm:gap-3">
                    <Input
                      aria-label={`Detail ${index + 1}`}
                      aria-invalid={Boolean(errors?.[index]?.label)}
                      aria-describedby={errorId}
                      placeholder="Example: Operating pressure"
                      {...register(`specifications.${index}.label`)}
                    />
                    <Input
                      aria-label={`Value of detail ${index + 1}`}
                      aria-invalid={Boolean(errors?.[index]?.value)}
                      aria-describedby={errorId}
                      placeholder="Example: 50 to 80 PSI"
                      className="max-sm:col-start-1 max-sm:row-start-2"
                      {...register(`specifications.${index}.value`)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-error hover:text-error"
                      aria-label={`Remove detail ${index + 1}`}
                      onClick={() => remove(index)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                  {rowError && (
                    <p id={errorId} className="mt-1 text-sm font-medium text-error">
                      {rowError}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <Button type="button" variant="outline" size="sm" onClick={() => append({ label: "", value: "" })}>
        <Plus aria-hidden />
        Add a detail
      </Button>
    </div>
  );
}
