"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { deleteCategory, saveCategory } from "@/lib/admin/category-actions";
import { rulesFrom } from "@/lib/form-rules";
import { slugify } from "@/lib/slugify";
import type { CategoryValues } from "@/schemas/catalog";
import type { Category } from "@/types/catalog";

const rules = rulesFrom(() => import("@/schemas/catalog").then((module) => module.categorySchema));

interface CategoryFormProps {
  /** Null shows the form for a new category. */
  category: Category | null;
  productCount: number;
  /** The place of a new category: after all the others. */
  nextOrder: number;
  /** Closes the form. The text says what was done; without it nothing changed. */
  onClose: (done?: string) => void;
}

export function CategoryForm({ category, productCount, nextOrder, onClose }: CategoryFormProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const prefix = category?.id ?? "new";
  const { register, handleSubmit, formState, setValue } = useForm<CategoryValues>({
    resolver: rules,
    defaultValues: category ?? { name: "", slug: "category", description: "", sortOrder: nextOrder },
  });
  const { errors, isSubmitting, isDirty } = formState;

  async function save(values: CategoryValues) {
    setProblem(null);
    const result = await saveCategory(category?.id ?? null, values).catch(() => null);
    if (result?.ok) onClose(category ? `${values.name} is saved.` : `${values.name} was added.`);
    else setProblem(result?.message ?? "The change was not saved. Check your connection and try again.");
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(save)} className="space-y-5">
      <UnsavedGuard isDirty={isDirty && !isSubmitting} />
      <Field
        id={`${prefix}-name`}
        label="Name of the category"
        hint="Example: RO Systems"
        error={errors.name?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("name", {
              // The link name of a new category is made for you. Later it stays, so old links keep working.
              onChange: (event) =>
                !category && setValue("slug", slugify(event.target.value) || `category-${nextOrder}`),
            })}
          />
        )}
      </Field>
      <Field
        id={`${prefix}-description`}
        label="Description (optional)"
        hint="Visitors see it above the products. Example: RO systems for homes, offices and factories."
        error={errors.description?.message}
      >
        {(control) => <Input {...control} {...register("description")} />}
      </Field>
      {problem && <Alert variant="destructive">{problem}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isBusy={isSubmitting}>
          {isSubmitting ? "Saving..." : category ? "Save changes" : "Add category"}
        </Button>
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => onClose()}>
          Cancel
        </Button>
        {category && productCount === 0 && (
          <div className="sm:ml-auto">
            <DeleteDialog
              noun="category"
              name={category.name}
              onDelete={() => deleteCategory(category.id)}
              onDeleted={() => onClose(`${category.name} was deleted.`)}
            />
          </div>
        )}
      </div>
      {category && productCount > 0 && (
        <p className="text-slate">
          To delete this category, first move its{" "}
          {productCount === 1 ? "product" : `${productCount} products`} to another one.
        </p>
      )}
    </form>
  );
}
