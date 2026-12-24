"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import type { SaveMessage } from "@/components/admin/save-bar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { deleteCategory, saveCategory } from "@/lib/admin/catalog-actions";
import { categorySchema, slugify, type CategoryValues } from "@/schemas/catalog";
import type { Category } from "@/types/catalog";

interface CategoryFormProps {
  /** Null shows the form for a new category. */
  category: Category | null;
  productCount: number;
}

export function CategoryForm({ category, productCount }: CategoryFormProps) {
  const [message, setMessage] = useState<SaveMessage | null>(null);
  const prefix = category?.slug ?? "new";
  const { register, handleSubmit, formState, setValue, getValues } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: category ?? { name: "", slug: "", description: "", sortOrder: 100 },
  });
  const { errors, isSubmitting } = formState;

  async function save(values: CategoryValues) {
    setMessage(null);
    const result = await saveCategory(category?.id ?? null, values).catch(() => null);
    setMessage(
      result?.ok
        ? { ok: true, text: "Saved." }
        : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
    );
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(save)}
      className="rounded-card border border-line bg-white p-5 md:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-h3">
          {category ? category.name : "Add a category"}
          {category && (
            <span className="ml-3 text-sm font-normal text-slate [font-stretch:100%]">
              {productCount} {productCount === 1 ? "product" : "products"}
            </span>
          )}
        </h2>
        {category && <DeleteDialog name={category.name} onDelete={() => deleteCategory(category.id)} />}
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_7rem]">
        <Field id={`${prefix}-name`} label="Name" error={errors.name?.message}>
          {(control) => (
            <Input
              {...control}
              {...register("name", {
                onChange: () => !category && setValue("slug", slugify(getValues("name"))),
              })}
            />
          )}
        </Field>
        <Field id={`${prefix}-slug`} label="Short name for links" error={errors.slug?.message}>
          {(control) => <Input {...control} {...register("slug")} />}
        </Field>
        <Field id={`${prefix}-order`} label="Order" error={errors.sortOrder?.message}>
          {(control) => (
            <Input {...control} type="number" min={0} {...register("sortOrder", { valueAsNumber: true })} />
          )}
        </Field>
        <Field
          id={`${prefix}-description`}
          label="Description"
          error={errors.description?.message}
          className="md:col-span-3"
        >
          {(control) => <Input {...control} {...register("description")} />}
        </Field>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button type="submit" variant={category ? "outline" : "default"} size="sm" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : category ? "Save category" : "Add category"}
        </Button>
        {message && (
          <Alert
            role={message.ok ? "status" : "alert"}
            variant={message.ok ? "success" : "destructive"}
            className="py-2"
          >
            {message.text}
          </Alert>
        )}
      </div>
    </form>
  );
}
