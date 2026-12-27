"use client";

import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FoldedSection, FormSection } from "@/components/admin/form-section";
import { LetterCount } from "@/components/admin/google-preview";
import { ImagesField } from "@/components/admin/images-field";
import { WriteWithAi } from "@/components/admin/write-with-ai";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { absoluteUrl } from "@/config/routes";
import { slugify } from "@/lib/slugify";
import type { ServiceValues } from "@/schemas/catalog";

/** Fields that products and services have in common. Both forms contain every field of ServiceValues used here. */
type SharedValues = Omit<ServiceValues, "includes" | "suitedFor">;

interface BasicFieldsProps {
  isNew: boolean;
  noun: "product" | "service";
  nameExample: string;
  /** Offers to write the two descriptions. */
  hasAi: boolean;
  children?: React.ReactNode;
}

export function BasicFields({ isNew, noun, nameExample, hasAi, children }: BasicFieldsProps) {
  const { register, setValue, getValues, formState } = useFormContext<SharedValues>();
  const { errors, dirtyFields, isSubmitted } = formState;

  return (
    <FormSection title="Name and description" isCollapsible startsOpen>
      <Field
        id="name"
        label={`Name of the ${noun}`}
        hint={`Example: ${nameExample}`}
        error={errors.name?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("name", {
              onChange: () => {
                // A new item's page address follows its name until someone edits the address.
                if (isNew && !dirtyFields.slug)
                  setValue("slug", slugify(getValues("name")), { shouldValidate: isSubmitted });
              },
            })}
          />
        )}
      </Field>
      {hasAi && <WriteWithAi kind={noun} />}
      <Field
        id="shortDescription"
        label="Subtitle"
        hint={
          noun === "product"
            ? "The line under the name. Example: RO systems for hotels and offices"
            : "The line under the name. Example: Softener service for homes and factories"
        }
        error={errors.shortDescription?.message}
      >
        {(control) => (
          <>
            <Textarea {...control} rows={3} className="min-h-24" {...register("shortDescription")} />
            <FieldLetterCount name="shortDescription" max={200} />
          </>
        )}
      </Field>
      <Field
        id="description"
        label={noun === "product" ? "Product Overview (optional)" : "Service Overview (optional)"}
        hint={
          noun === "product"
            ? "Benefits in simple words. Example: Clean water for your staff all day."
            : "What you do, in simple words. Example: We clean the tank and check the valve."
        }
        error={errors.description?.message}
      >
        {(control) => <Textarea {...control} rows={7} {...register("description")} />}
      </Field>
      {children}
    </FormSection>
  );
}

function FieldLetterCount({ name, max }: { name: "shortDescription"; max: number }) {
  const { control } = useFormContext<SharedValues>();
  return <LetterCount length={(useWatch({ control, name }) ?? "").length} max={max} />;
}

interface PhotoFieldsProps {
  noun: "product" | "service";
  onBusyChange: (isBusy: boolean) => void;
}

export function PhotoFields({ noun, onBusyChange }: PhotoFieldsProps) {
  const { control, formState, getValues, setValue } = useFormContext<SharedValues>();
  const errors = formState.errors.images;
  return (
    <FormSection
      title="Photos"
      hint={
        noun === "product"
          ? "The first photo goes at the top. The others show in the gallery."
          : "The first photo goes at the top of its page. The last one shows on the homepage card."
      }
      isCollapsible
    >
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
            onAdd={(image) => setValue("images", [...getValues("images"), image], { shouldDirty: true })}
            onBusyChange={onBusyChange}
          />
        )}
      />
    </FormSection>
  );
}

/** Made from the name, so most people never open it. The words in Google are changed in SEO Settings only. */
export function AddressField({ isNew, pathPrefix }: { isNew: boolean; pathPrefix: string }) {
  const { register, control, formState } = useFormContext<SharedValues>();
  const { errors } = formState;
  const slug = useWatch({ control, name: "slug" });
  const [isOpen, setIsOpen] = useState(false);
  // Without a name there is no address yet. That is one problem to fix, not two.
  const slugError = errors.name ? undefined : errors.slug;
  return (
    <FoldedSection
      title="Page address (optional)"
      hint="Filled in for you from the name."
      isOpen={isOpen || Boolean(slugError)}
      onOpenChange={setIsOpen}
    >
      <Field
        id="slug"
        label="Last part of the web address"
        hint={
          isNew
            ? "Use small letters, numbers and dashes."
            : "If you change it, old links to this page stop working."
        }
        error={slugError?.message}
      >
        {(field) => (
          <>
            <Input {...field} {...register("slug")} />
            <p className="text-sm break-all text-slate">{absoluteUrl(`${pathPrefix}/${slug || "..."}`)}</p>
          </>
        )}
      </Field>
    </FoldedSection>
  );
}
