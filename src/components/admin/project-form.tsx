"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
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
    listPath: ADMIN_ROUTES.projects,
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
              hint="For people who cannot see it, and for Google. Example: RO system above a water cooler"
              error={imageErrors?.alt?.message}
            >
              {(field) => <Input {...field} {...register("image.alt")} />}
            </Field>
            <Field
              id="focus"
              label="Which part must stay in view?"
              hint="Some places show only a part of the photo. See the result under How visitors see it."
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
          hint="The size, or the kind of system. Example: 250 LPH"
          error={errors.headline?.message}
        >
          {(field) => <Input {...field} {...register("headline")} />}
        </Field>
        <Field
          id="title"
          label="What you installed"
          hint="Example: RO system with 80 litre water cooler"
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
          hint="Adds a link to this product under the photo."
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

/** Choose a group that exists, or press "Add a new group" and write its name. */
function GroupField({ groups }: { groups: string[] }) {
  const { register, setValue, control, formState } = useFormContext<ProjectInput>();
  const [isNew, setIsNew] = useState(groups.length === 0);
  const current = useWatch({ control, name: "groupName" });
  const [before, setBefore] = useState(current);
  const error = formState.errors.groupName?.message;
  const hint = "Projects in the same group stand together on the Projects page.";

  function show(adding: boolean) {
    if (adding) setBefore(current);
    setIsNew(adding);
    setValue("groupName", adding ? "" : before, { shouldDirty: true });
  }

  return (
    <div className="space-y-3">
      {isNew ? (
        <Field id="groupName" label="Name of the new group" hint={hint} error={error}>
          {(field) => (
            <Input
              {...field}
              autoFocus={groups.length > 0}
              placeholder="Example: Pressure pumps"
              {...register("groupName")}
            />
          )}
        </Field>
      ) : (
        <Field id="group" label="Group" hint={hint} error={error}>
          {(field) => (
            <NativeSelect
              {...field}
              value={current}
              onChange={(event) => setValue("groupName", event.target.value, { shouldDirty: true })}
            >
              {groups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
      )}
      {groups.length > 0 && (
        <Button type="button" variant="outline" size="sm" onClick={() => show(!isNew)}>
          {!isNew && <Plus aria-hidden />}
          {isNew ? "Choose an existing group" : "Add a new group"}
        </Button>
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
