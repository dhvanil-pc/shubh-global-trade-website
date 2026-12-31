"use client";

import { AlignLeft, FileText, Globe, Images } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { AdminLink } from "@/components/admin/admin-link";
import { countOf, FormSection } from "@/components/admin/form-section";
import { GooglePreview, LetterCount } from "@/components/admin/google-preview";
import { ImagesField } from "@/components/admin/images-field";
import { WriteWithAi } from "@/components/admin/write-with-ai";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_ROUTES } from "@/config/admin";
import { absoluteUrl } from "@/config/routes";
import { slugify } from "@/lib/slugify";
import type { ServiceValues } from "@/schemas/catalog";

/** Fields that products and services have in common. Blog posts share the page address. Both forms contain every field of ServiceValues used here. */
type SharedValues = Omit<ServiceValues, "includes" | "suitedFor">;
type Noun = "product" | "service";

interface BasicFieldsProps {
  isNew: boolean;
  noun: Noun;
  /** Offers to write the texts of the page. */
  hasAi: boolean;
}

export function BasicFields({ isNew, noun, hasAi }: BasicFieldsProps) {
  const { register, setValue, getValues, formState, control } = useFormContext<SharedValues>();
  const { errors, dirtyFields, isSubmitted } = formState;
  const subtitle = useWatch({ control, name: "shortDescription" }) ?? "";

  return (
    <FormSection title="Basic Information" icon={FileText} isCollapsible startsOpen>
      <Field id="name" label={`Name of the ${noun}`} error={errors.name?.message} isRequired>
        {(field) => (
          <Input
            {...field}
            placeholder={
              noun === "product" ? "Example: Commercial RO Systems" : "Example: Water softener service"
            }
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
        hint="The line under the name."
        aside={<LetterCount length={subtitle.length} max={200} />}
        error={errors.shortDescription?.message}
        isRequired
      >
        {(field) => (
          <Textarea
            {...field}
            rows={2}
            className="min-h-20"
            placeholder={
              noun === "product"
                ? "Example: RO systems for hotels and offices"
                : "Example: Softener service for homes and factories"
            }
            {...register("shortDescription")}
          />
        )}
      </Field>
    </FormSection>
  );
}

export function DescriptionField({ noun }: { noun: Noun }) {
  const { register, control, formState } = useFormContext<SharedValues>();
  const text = useWatch({ control, name: "description" }) ?? "";
  return (
    <FormSection
      title="Description"
      icon={AlignLeft}
      summary={text.trim() || "Empty"}
      hint="An empty line starts a new paragraph."
      isCollapsible
    >
      <Field
        id="description"
        label={noun === "product" ? "Product Overview" : "Service Overview"}
        error={formState.errors.description?.message}
      >
        {(field) => <Textarea {...field} rows={7} {...register("description")} />}
      </Field>
    </FormSection>
  );
}

interface PhotoFieldsProps {
  noun: Noun;
  onBusyChange: (isBusy: boolean) => void;
}

export function PhotoFields({ noun, onBusyChange }: PhotoFieldsProps) {
  const { control, formState, getValues, setValue } = useFormContext<SharedValues>();
  const errors = formState.errors.images;
  const images = useWatch({ control, name: "images" });
  return (
    <FormSection
      title="Photos"
      icon={Images}
      summary={countOf(images.length, "photo", "No photos yet")}
      hint={
        noun === "product"
          ? "The first photo goes at the top. The others show in the gallery."
          : "The first photo is the main photo. It shows on every card and at the top of its page."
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

interface AddressFieldProps {
  noun: Noun | "post";
  isNew: boolean;
  pathPrefix: string;
  companyName: string;
  /** The words in Google now. They are changed under SEO Settings only. */
  seo: { id: string; title: string | null; description: string | null } | null;
}

/** The web address, made from the name so most people never open it, and how the page looks in Google. */
export function AddressField({ noun, isNew, pathPrefix, companyName, seo }: AddressFieldProps) {
  const { register, control, formState } = useFormContext<SharedValues>();
  const { errors } = formState;
  const [slug, name, subtitle] = useWatch({ control, name: ["slug", "name", "shortDescription"] });
  const address = absoluteUrl(`${pathPrefix}/${slug || "..."}`);
  return (
    <FormSection
      title="SEO and Page Address"
      icon={Globe}
      summary={slug ? `/${slug}` : "Made from the name"}
      isCollapsible
    >
      <Field
        id="slug"
        label="Last part of the web address"
        hint={
          isNew
            ? "Filled in for you. Use small letters, numbers and dashes."
            : "If you change it, old links to this page stop working."
        }
        // Without a name there is no address yet. That is one problem to fix, not two.
        error={errors.name ? undefined : errors.slug?.message}
        isRequired
      >
        {(field) => (
          <>
            <Input {...field} {...register("slug")} />
            <p className="text-sm break-all text-slate">{address}</p>
          </>
        )}
      </Field>
      <div className="rounded-control border border-line p-3.5">
        <p className="mb-2 text-sm font-medium">How it can look in Google</p>
        <GooglePreview
          isWide
          address={address}
          title={seo?.title || `${name || "Name"} | ${companyName}`}
          text={seo?.description || subtitle || "The subtitle shows here."}
        />
      </div>
      <p className="text-slate">
        {seo ? (
          <>
            These words are changed in one place:{" "}
            <AdminLink
              href={`${ADMIN_ROUTES.seo}?part=${noun}s&edit=${seo.id}`}
              className="text-link font-semibold"
            >
              open them in SEO Settings
            </AdminLink>
          </>
        ) : (
          `Google gets the ${noun === "post" ? "title and the summary" : "name and the subtitle"}. After adding the ${noun} you can write other words under SEO Settings.`
        )}
      </p>
    </FormSection>
  );
}
