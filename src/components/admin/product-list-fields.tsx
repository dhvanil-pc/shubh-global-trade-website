"use client";

import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductValues } from "@/schemas/catalog";

const removeClasses = "text-error hover:text-error";
const errorClasses = "mt-1 text-sm font-medium text-error";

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
