"use client";

import { Plus, X } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductValues } from "@/schemas/catalog";

export function SpecificationsField() {
  const { control, register, formState } = useFormContext<ProductValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "specifications" });
  const errors = formState.errors.specifications;

  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {fields.map((field, index) => {
          const rowError = errors?.[index]?.label?.message ?? errors?.[index]?.value?.message;
          const errorId = rowError ? `spec-error-${index}` : undefined;
          return (
            <li key={field.id}>
              <div className="grid grid-cols-[1fr_1fr_auto] gap-2 md:gap-3">
                <Input
                  aria-label={`Specification ${index + 1} name`}
                  aria-invalid={Boolean(errors?.[index]?.label)}
                  aria-describedby={errorId}
                  placeholder="Operating pressure"
                  {...register(`specifications.${index}.label`)}
                />
                <Input
                  aria-label={`Specification ${index + 1} value`}
                  aria-invalid={Boolean(errors?.[index]?.value)}
                  aria-describedby={errorId}
                  placeholder="2 years"
                  {...register(`specifications.${index}.value`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove specification ${index + 1}`}
                  onClick={() => remove(index)}
                >
                  <X aria-hidden />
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
      <Button type="button" variant="outline" size="sm" onClick={() => append({ label: "", value: "" })}>
        <Plus aria-hidden />
        Add specification
      </Button>
    </div>
  );
}
