"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { FieldRow } from "@/components/admin/form-section";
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
  /** The groups of the blog are saved elsewhere, and can be deleted while there are posts in them. */
  blog?: { save: typeof saveCategory; remove: typeof deleteCategory };
  /** Closes the form. The text says what was done; without it nothing changed. */
  onClose: (done?: string) => void;
}

export function CategoryForm({ category, productCount, nextOrder, blog, onClose }: CategoryFormProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const prefix = category?.id ?? "new";
  const { register, handleSubmit, formState, setValue } = useForm<CategoryValues>({
    resolver: rules,
    defaultValues: category ?? { name: "", slug: "category", description: "", sortOrder: nextOrder },
  });
  const { errors, isSubmitting, isDirty } = formState;
  const { save: store, remove } = blog ?? { save: saveCategory, remove: deleteCategory };

  async function save(values: CategoryValues) {
    setProblem(null);
    const result = await store(category?.id ?? null, values).catch(() => null);
    if (result?.ok) onClose(category ? `${values.name} is saved.` : `${values.name} was added.`);
    else setProblem(result?.message ?? "The change was not saved. Check your connection and try again.");
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(save)} className="space-y-4 pt-1">
      <UnsavedGuard isDirty={isDirty && !isSubmitting} />
      <FieldRow>
        <Field id={`${prefix}-name`} label="Name of the category" error={errors.name?.message} isRequired>
          {(control) => (
            <Input
              {...control}
              autoFocus
              placeholder={blog ? "Example: Water Testing" : "Example: RO Systems"}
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
          label="Description"
          hint="A note for you. Visitors do not see it."
          error={errors.description?.message}
        >
          {(control) => (
            <Input
              {...control}
              placeholder={
                blog
                  ? "Example: How to test and read your water"
                  : "Example: RO systems for homes, offices and factories"
              }
              {...register("description")}
            />
          )}
        </Field>
      </FieldRow>
      {problem && <Alert variant="destructive">{problem}</Alert>}
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" isBusy={isSubmitting}>
          {isSubmitting ? "Saving..." : category ? "Save changes" : "Add category"}
        </Button>
        <Button
          type="button"
          variant="outline"
          data-leave=""
          disabled={isSubmitting}
          onClick={() => onClose()}
        >
          Cancel
        </Button>
        {category && (blog || productCount === 0) && (
          <div className="sm:ml-auto">
            <DeleteDialog
              noun="category"
              name={category.name}
              onDelete={() => remove(category.id)}
              onDeleted={() => onClose(`${category.name} was deleted.`)}
            />
          </div>
        )}
      </div>
      {category && blog && productCount > 0 && (
        <p className="text-slate">
          Deleting it deletes no articles. Its {productCount === 1 ? "article" : `${productCount} articles`}{" "}
          will have no category.
        </p>
      )}
      {category && !blog && productCount > 0 && (
        <p className="text-slate">
          This category can be deleted once it is empty. First move its{" "}
          {productCount === 1 ? "product" : `${productCount} products`} to another one.
        </p>
      )}
    </form>
  );
}
