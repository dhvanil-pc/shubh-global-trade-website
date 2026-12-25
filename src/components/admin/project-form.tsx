"use client";

import Image from "next/image";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ROUTES } from "@/config/routes";
import { saveProject } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { projectSchema, ProjectValues } from "@/schemas/site";
import type { Project } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.projectSchema));

type ProjectInput = z.input<typeof projectSchema>;

const EMPTY: ProjectInput = {
  headline: "",
  title: "",
  groupName: "",
  productId: null,
  image: null,
  focus: "50% 50%",
  showOnHome: false,
  sortOrder: 100,
  isPublished: false,
};

const FOCUS = [
  { value: "50% 0%", label: "The top" },
  { value: "50% 30%", label: "The upper part" },
  { value: "50% 50%", label: "The middle" },
  { value: "50% 70%", label: "The lower part" },
  { value: "50% 100%", label: "The bottom" },
];

const NEW_GROUP = "new-group";

interface ProjectFormProps {
  project: Project | null;
  /** The groups that are in use. */
  groups: string[];
  products: { id: string; name: string }[];
  /** The place of a new project: after all the others. */
  nextOrder: number;
}

export function ProjectForm({ project, groups, products, nextOrder }: ProjectFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<ProjectInput, unknown, ProjectValues>({
    resolver: rules,
    defaultValues: project ?? { ...EMPTY, sortOrder: nextOrder, groupName: groups[0] ?? "" },
  });
  const saving = useSaveItem<ProjectValues>({
    id: project?.id ?? null,
    listPath: ROUTES.adminProjects,
    save: saveProject,
    onSaved: (values) => form.reset(values),
  });
  const { register, control, setValue } = form;
  const { errors } = form.formState;
  const hasImage = useWatch({ control, name: "image" }) !== null;
  /** The photo itself, or the words that describe it. */
  const imageErrors = errors.image as { message?: string; alt?: { message?: string } } | undefined;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={project ? "Save changes" : "Add project"}
      isBusy={isUploading}
      preview={<ProjectPreview />}
    >
      <FormSection title="Photo" hint="Use a photo of your own work.">
        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <SizedPhotoField
              value={field.value}
              kind="photo"
              error={imageErrors?.message}
              onChange={(image) =>
                setValue("image", image, { shouldDirty: true, shouldValidate: Boolean(imageErrors) })
              }
              onBusyChange={setIsUploading}
            />
          )}
        />
        {hasImage && (
          <>
            <Field
              id="image-alt"
              label="What does this photo show?"
              hint="For people who cannot see it, and for Google. For example: RO system above a water cooler"
              error={imageErrors?.alt?.message}
            >
              {(field) => <Input {...field} {...register("image.alt")} />}
            </Field>
            <Field
              id="focus"
              label="Which part must stay in view?"
              hint="Some places show only a part of the photo. You see the result in the small picture."
            >
              {(field) => (
                <NativeSelect {...field} {...register("focus")}>
                  {FOCUS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
          </>
        )}
      </FormSection>

      <FormSection title="Words under the photo">
        <Field
          id="headline"
          label="First line, in large letters"
          hint="The size, or the kind of system. For example: 250 LPH"
          error={errors.headline?.message}
        >
          {(field) => <Input {...field} {...register("headline")} />}
        </Field>
        <Field
          id="title"
          label="What you installed"
          hint="For example: RO system with 80 litre water cooler"
          error={errors.title?.message}
        >
          {(field) => <Input {...field} {...register("title")} />}
        </Field>
      </FormSection>

      <FormSection title="Where it shows">
        <GroupField groups={groups} />
        <Field
          id="productId"
          label="Product of the same kind (optional)"
          hint="Adds a link to this product beside the group."
        >
          {(field) => (
            <NativeSelect {...field} {...register("productId", { setValueAs: (value) => value || null })}>
              <option value="">No link</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
          <input type="checkbox" className="mt-0.5 size-6 shrink-0 accent-blue" {...register("showOnHome")} />
          <span>
            <span className="block font-medium">Show on the homepage too</span>
            <span className="text-sm text-slate">The first 7 marked projects show there.</span>
          </span>
        </label>
      </FormSection>
    </ItemForm>
  );
}

/** Choose a group that exists, or write the name of a new one. */
function GroupField({ groups }: { groups: string[] }) {
  const { register, setValue, control, formState } = useFormContext<ProjectInput>();
  const [isNew, setIsNew] = useState(groups.length === 0);
  const current = useWatch({ control, name: "groupName" });
  const error = formState.errors.groupName?.message;
  return (
    <div className="space-y-3">
      <Field
        id="group"
        label="Group"
        hint="Projects in the same group stand together on the Projects page."
        error={isNew ? undefined : error}
      >
        {(field) => (
          <NativeSelect
            {...field}
            value={isNew ? NEW_GROUP : current}
            onChange={(event) => {
              const chosen = event.target.value;
              setIsNew(chosen === NEW_GROUP);
              setValue("groupName", chosen === NEW_GROUP ? "" : chosen, { shouldDirty: true });
            }}
          >
            {groups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
            <option value={NEW_GROUP}>New group</option>
          </NativeSelect>
        )}
      </Field>
      {isNew && (
        <Field id="groupName" label="Name of the new group" hint="For example: Pressure pumps" error={error}>
          {(field) => <Input {...field} {...register("groupName")} />}
        </Field>
      )}
    </div>
  );
}

function ProjectPreview() {
  const { control } = useFormContext<ProjectInput>();
  const [image, focus, headline, title] = useWatch({
    control,
    name: ["image", "focus", "headline", "title"],
  });
  return (
    <section aria-labelledby="preview-heading" className="rounded-card bg-tide p-5">
      <h2 id="preview-heading" className="text-h3">
        How visitors see it
      </h2>
      <div className="mx-auto mt-4 max-w-56">
        <div className="relative aspect-[4/5] overflow-hidden rounded-control bg-stage">
          {image && (
            <Image
              src={image.src}
              alt=""
              fill
              sizes="224px"
              className="object-cover"
              style={{ objectPosition: focus }}
            />
          )}
        </div>
        <p className="mt-3 leading-snug">
          <span className="figures block text-h3 leading-tight text-navy">{headline || "First line"}</span>
          <span>{title || "What you installed"}</span>
        </p>
      </div>
    </section>
  );
}
