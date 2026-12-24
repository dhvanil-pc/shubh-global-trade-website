"use client";

import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { FormSection } from "@/components/admin/form-section";
import { ImagesField } from "@/components/admin/images-field";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { slugify, type ServiceValues } from "@/schemas/catalog";

/** Fields that products and services have in common. Both forms contain every field of ServiceValues used here. */
type SharedValues = Omit<ServiceValues, "includes" | "suitedFor">;

export function BasicFields({
  isNew,
  pathPrefix,
  children,
}: {
  isNew: boolean;
  pathPrefix: string;
  children?: React.ReactNode;
}) {
  const { register, setValue, getValues, formState } = useFormContext<SharedValues>();
  const { errors } = formState;
  /** A new item's address follows its name until someone edits the address. */
  const [followsName, setFollowsName] = useState(isNew);

  return (
    <FormSection title="Basics">
      <Field id="name" label="Name" error={errors.name?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("name", {
              onChange: () => {
                if (followsName)
                  setValue("slug", slugify(getValues("name")), { shouldValidate: formState.isSubmitted });
              },
            })}
          />
        )}
      </Field>
      <Field
        id="slug"
        label="Web address"
        hint={
          isNew
            ? `Shown after ${pathPrefix}/`
            : `Shown after ${pathPrefix}/. Changing it breaks existing links and search results.`
        }
        error={errors.slug?.message}
      >
        {(control) => <Input {...control} {...register("slug", { onChange: () => setFollowsName(false) })} />}
      </Field>
      <Field
        id="shortDescription"
        label="Short description"
        hint="One sentence for lists. Up to 200 characters."
        error={errors.shortDescription?.message}
      >
        {(control) => (
          <Textarea {...control} rows={2} className="min-h-20" {...register("shortDescription")} />
        )}
      </Field>
      <Field
        id="description"
        label="Full description"
        hint="Leave an empty line between paragraphs."
        error={errors.description?.message}
      >
        {(control) => <Textarea {...control} rows={7} {...register("description")} />}
      </Field>
      {children}
    </FormSection>
  );
}

export function PhotoFields({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const { control, formState } = useFormContext<SharedValues>();
  const errors = formState.errors.images;
  return (
    <FormSection title="Photos">
      <Controller
        control={control}
        name="images"
        render={({ field }) => (
          <ImagesField
            value={field.value}
            altErrors={field.value.map(
              (_, index) => errors?.[index]?.alt?.message ?? errors?.[index]?.src?.message,
            )}
            onChange={field.onChange}
            onBusyChange={onBusyChange}
          />
        )}
      />
    </FormSection>
  );
}

export function SearchFields() {
  const { register, formState } = useFormContext<SharedValues>();
  const { errors } = formState;
  return (
    <FormSection
      title="Search results and order"
      hint="Leave the search fields empty to use the name and short description."
    >
      <Field
        id="seoTitle"
        label="Search title (optional)"
        hint="Up to 70 characters. About 60 show in Google."
        error={errors.seoTitle?.message}
      >
        {(control) => <Input {...control} {...register("seoTitle")} />}
      </Field>
      <Field
        id="seoDescription"
        label="Search description (optional)"
        hint="Up to 170 characters."
        error={errors.seoDescription?.message}
      >
        {(control) => <Textarea {...control} rows={2} className="min-h-20" {...register("seoDescription")} />}
      </Field>
      <Field
        id="sortOrder"
        label="Order in lists"
        hint="Smaller numbers come first."
        error={errors.sortOrder?.message}
      >
        {(control) => (
          <Input
            {...control}
            type="number"
            min={0}
            className="max-w-40"
            {...register("sortOrder", { valueAsNumber: true })}
          />
        )}
      </Field>
    </FormSection>
  );
}
