"use client";

import { Captions, ImageIcon, Plus, Rows3 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { FieldRow, FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { Empty, LivePreview } from "@/components/admin/live-preview";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ADMIN_ROUTES } from "@/config/admin";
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
    shouldFocusError: false,
    defaultValues: project ?? { ...EMPTY, sortOrder: nextOrder, groupName: groups[0] ?? "" },
  });
  const saving = useSaveItem<ProjectValues>({
    id: project?.id ?? null,
    listPath: ADMIN_ROUTES.projects,
    save: saveProject,
    onSaved: (values) => form.reset(values),
  });
  const { register } = form;
  const { errors } = form.formState;
  const isNew = !project;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={isNew ? "Add project" : "Save changes"}
      isNew={isNew}
      isBusy={isUploading}
      listHref={ADMIN_ROUTES.projects}
      preview={<ProjectPreview isNew={isNew} />}
    >
      <ProjectPhoto onBusyChange={setIsUploading} />

      <FormSection title="Words under the Photo" icon={Captions}>
        <FieldRow>
          <Field
            id="headline"
            label="First line, in large letters"
            error={errors.headline?.message}
            isRequired
          >
            {(field) => <Input {...field} placeholder="Example: 250 LPH" {...register("headline")} />}
          </Field>
          <Field id="title" label="What you installed" error={errors.title?.message} isRequired>
            {(field) => (
              <Input
                {...field}
                placeholder="Example: RO system with 80 litre water cooler"
                {...register("title")}
              />
            )}
          </Field>
        </FieldRow>
      </FormSection>

      <FormSection title="Where It Shows" icon={Rows3}>
        <FieldRow>
          <GroupField groups={groups} />
          <Field id="productId" label="Product of the same kind" hint="Adds a link to it under the photo.">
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
        </FieldRow>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control border border-line p-3 transition-colors duration-150 hover:border-blue has-checked:bg-mist">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-blue" {...register("showOnHome")} />
          <span>
            <span className="block font-medium">Show on the homepage too</span>
            <span className="text-sm text-slate">The first 7 marked projects show there.</span>
          </span>
        </label>
      </FormSection>
    </ItemForm>
  );
}

function ProjectPhoto({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const { register, control, setValue, formState } = useFormContext<ProjectInput>();
  const hasImage = useWatch({ control, name: "image" }) !== null;
  /** The photo itself, or the words that describe it. */
  const errors = formState.errors.image as { message?: string; alt?: { message?: string } } | undefined;
  return (
    <FormSection title="Photo" icon={ImageIcon} hint="Use a photo of your own work.">
      <Controller
        control={control}
        name="image"
        render={({ field }) => (
          <SizedPhotoField
            value={field.value}
            kind="photo"
            error={errors?.message}
            onChange={(image) =>
              setValue("image", image, { shouldDirty: true, shouldValidate: Boolean(errors) })
            }
            onBusyChange={onBusyChange}
          />
        )}
      />
      {hasImage && (
        <FieldRow>
          <Field
            id="image-alt"
            label="What does this photo show?"
            hint="For people who cannot see it, and for Google."
            error={errors?.alt?.message}
            isRequired
          >
            {(field) => (
              <Input
                {...field}
                placeholder="Example: RO system above a water cooler"
                {...register("image.alt")}
              />
            )}
          </Field>
          <Field
            id="focus"
            label="Which part must stay in view?"
            hint="Tall photos are cut a little. See the preview."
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
        </FieldRow>
      )}
    </FormSection>
  );
}

/** Choose a group that exists, or press "Add a new group" and write its name. */
function GroupField({ groups }: { groups: string[] }) {
  const { register, setValue, control, formState } = useFormContext<ProjectInput>();
  const [isNew, setIsNew] = useState(groups.length === 0);
  const current = useWatch({ control, name: "groupName" });
  const [before, setBefore] = useState(current);
  const error = formState.errors.groupName?.message;
  const hint = "Projects of one group stand together.";

  function show(adding: boolean) {
    if (adding) setBefore(current);
    setIsNew(adding);
    setValue("groupName", adding ? "" : before, { shouldDirty: true });
  }

  return (
    <div className="space-y-1.5">
      {isNew ? (
        <Field id="groupName" label="Name of the new group" hint={hint} error={error} isRequired>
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
        <Field id="group" label="Group" hint={hint} error={error} isRequired>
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
        <Button type="button" variant="ghost" size="sm" className="-ml-3" onClick={() => show(!isNew)}>
          {!isNew && <Plus aria-hidden />}
          {isNew ? "Choose an existing group" : "Add a new group"}
        </Button>
      )}
    </div>
  );
}

function ProjectPreview({ isNew }: { isNew: boolean }) {
  const { control } = useFormContext<ProjectInput>();
  const [image, focus, headline, title, isPublished] = useWatch({
    control,
    name: ["image", "focus", "headline", "title", "isPublished"],
  });
  return (
    <LivePreview hint="The photo on the Projects page." isNew={isNew} isPublished={isPublished}>
      {() => (
        <div className="mx-auto max-w-60">
          <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-control bg-stage">
            {image ? (
              <Image
                src={image.src}
                alt=""
                fill
                sizes="240px"
                className="object-cover"
                style={{ objectPosition: focus }}
              />
            ) : (
              <Empty>Your photo shows here.</Empty>
            )}
          </div>
          <p className="mt-3 leading-snug wrap-anywhere">
            <span className="figures block text-h3 leading-tight text-navy">
              {headline || <Empty>First line</Empty>}
            </span>
            <span className="text-slate">{title || "What you installed"}</span>
          </p>
        </div>
      )}
    </LivePreview>
  );
}
