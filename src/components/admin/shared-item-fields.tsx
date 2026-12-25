"use client";

import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FoldedSection, FormSection } from "@/components/admin/form-section";
import { GooglePreview, LetterCount } from "@/components/admin/google-preview";
import { ImagesField } from "@/components/admin/images-field";
import { WriteWithAi } from "@/components/admin/write-with-ai";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { absoluteUrl } from "@/config/routes";
import { savedSettings } from "@/content/site-settings";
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
    <FormSection title="Name and description">
      <Field
        id="name"
        label={`Name of the ${noun}`}
        hint={`For example: ${nameExample}`}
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
        label="Short description"
        hint="One or two sentences. Visitors read this first, beside the photo."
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
        label="Full description (optional)"
        hint={`Shown on the page of this ${noun}. Leave an empty line to start a new paragraph.`}
        error={errors.description?.message}
      >
        {(control) => <Textarea {...control} rows={7} {...register("description")} />}
      </Field>
      {children}
    </FormSection>
  );
}

function FieldLetterCount({
  name,
  max,
}: {
  name: "shortDescription" | "seoTitle" | "seoDescription";
  max: number;
}) {
  const { control } = useFormContext<SharedValues>();
  return <LetterCount length={(useWatch({ control, name }) ?? "").length} max={max} />;
}

export function PhotoFields({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const { control, formState, getValues, setValue } = useFormContext<SharedValues>();
  const errors = formState.errors.images;
  return (
    <FormSection title="Photos" hint="The main photo is the one visitors see in lists.">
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

/** Filled in automatically from the name and short description, so most people never open it. */
export function SearchFields({ isNew, pathPrefix }: { isNew: boolean; pathPrefix: string }) {
  const { register, formState } = useFormContext<SharedValues>();
  const { errors } = formState;
  const [isOpen, setIsOpen] = useState(false);
  // Without a name there is no address yet. That is one problem to fix, not two.
  const slugError = errors.name ? undefined : errors.slug;
  const hasError = Boolean(slugError || errors.seoTitle || errors.seoDescription);
  return (
    <FoldedSection
      title="Google and page address (optional)"
      hint="Filled in for you. Open it only if you want different words in Google."
      isOpen={isOpen || hasError}
      onOpenChange={setIsOpen}
    >
      <ItemGooglePreview pathPrefix={pathPrefix} />
      <Field
        id="seoTitle"
        label="Title in Google"
        hint="Leave empty to use the name."
        error={errors.seoTitle?.message}
      >
        {(control) => (
          <>
            <Input {...control} {...register("seoTitle")} />
            <FieldLetterCount name="seoTitle" max={70} />
          </>
        )}
      </Field>
      <Field
        id="seoDescription"
        label="Text in Google"
        hint="Leave empty to use the short description."
        error={errors.seoDescription?.message}
      >
        {(control) => (
          <>
            <Textarea {...control} rows={3} className="min-h-24" {...register("seoDescription")} />
            <FieldLetterCount name="seoDescription" max={170} />
          </>
        )}
      </Field>
      <Field
        id="slug"
        label="Page address"
        hint={
          isNew
            ? "The last part of the web address. It is made from the name. Use small letters, numbers and dashes."
            : "The last part of the web address. If you change it, old links to this page stop working."
        }
        error={slugError?.message}
      >
        {(control) => <Input {...control} {...register("slug")} />}
      </Field>
    </FoldedSection>
  );
}

function ItemGooglePreview({ pathPrefix }: { pathPrefix: string }) {
  const { control } = useFormContext<SharedValues>();
  const [name, slug, shortDescription, seoTitle, seoDescription] = useWatch({
    control,
    name: ["name", "slug", "shortDescription", "seoTitle", "seoDescription"],
  });
  return (
    <div className="border-y border-line py-4">
      <p className="mb-2 text-slate">How it can look in Google</p>
      <GooglePreview
        address={absoluteUrl(`${pathPrefix}/${slug || "..."}`)}
        title={seoTitle || `${name || "Name"} | ${savedSettings.companyName}`}
        text={seoDescription || shortDescription || "The short description shows here."}
      />
    </div>
  );
}
