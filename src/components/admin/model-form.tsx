"use client";

import { FileText, Images, ListChecks, Table2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { ModelPreview } from "@/components/admin/card-preview";
import { countOf, FieldRow, FormSection } from "@/components/admin/form-section";
import { LetterCount } from "@/components/admin/google-preview";
import { ImagesField } from "@/components/admin/images-field";
import { ItemForm } from "@/components/admin/item-form";
import { LinesField } from "@/components/admin/lines-field";
import { SpecificationsField } from "@/components/admin/specifications-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { WriteWithAi } from "@/components/admin/write-with-ai";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_ROUTES } from "@/config/admin";
import { saveModel } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { modelSchema, ModelValues } from "@/schemas/catalog";
import type { ProductModel } from "@/types/catalog";

const rules = rulesFrom(() => import("@/schemas/catalog").then((module) => module.modelSchema));

const EMPTY: Omit<ProductModel, "id"> = {
  productId: "",
  name: "",
  shortDescription: "",
  capacity: null,
  price: null,
  images: [],
  specifications: [],
  features: [],
  sortOrder: 100,
  isPublished: false,
};

interface Named {
  id: string;
  name: string;
}

interface ModelFormProps {
  model: ProductModel | null;
  products: Named[];
  /** For a new model that is added from the page or the list of a product. */
  productId?: string;
  /** The place of a new model: after all the others. */
  nextOrder: number;
  hasAi: boolean;
}

export function ModelForm({ model, products, productId = "", nextOrder, hasAi }: ModelFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof modelSchema>, unknown, ModelValues>({
    resolver: rules,
    shouldFocusError: false,
    defaultValues: model ?? { ...EMPTY, productId, sortOrder: nextOrder },
  });
  const saving = useSaveItem<ModelValues>({
    id: model?.id ?? null,
    listPath: ADMIN_ROUTES.models,
    save: saveModel,
    onSaved: (values) => form.reset(values),
  });
  const isNew = !model;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={isNew ? "Add model" : "Save changes"}
      isNew={isNew}
      isBusy={isUploading}
      listHref={ADMIN_ROUTES.models}
      preview={<ModelPreview isNew={isNew} />}
    >
      <ModelDetails products={products} hasAi={hasAi} />
      <ModelPhotos onBusyChange={setIsUploading} />
      <ModelLists />
    </ItemForm>
  );
}

function ModelDetails({ products, hasAi }: { products: Named[]; hasAi: boolean }) {
  const { register, control, formState } = useFormContext<ModelValues>();
  const { errors } = formState;
  const subtitle = useWatch({ control, name: "shortDescription" }) ?? "";
  return (
    <FormSection title="Basic Information" icon={FileText} isCollapsible startsOpen>
      <FieldRow>
        <Field id="productId" label="Product" error={errors.productId?.message} isRequired>
          {(field) => (
            <NativeSelect {...field} {...register("productId")}>
              <option value="">Choose a product</option>
              {products.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field id="name" label="Name of the model" error={errors.name?.message} isRequired>
          {(field) => (
            <Input {...field} placeholder="Example: 100 LPH Commercial RO System" {...register("name")} />
          )}
        </Field>
      </FieldRow>
      {hasAi && <WriteWithAi kind="model" />}
      <FieldRow>
        <Field id="capacity" label="Capacity" error={errors.capacity?.message}>
          {(field) => <Input {...field} placeholder="Example: 100 LPH" {...register("capacity")} />}
        </Field>
        <Field id="price" label="Price" error={errors.price?.message}>
          {(field) => <Input {...field} placeholder="Example: ₹45,000" {...register("price")} />}
        </Field>
      </FieldRow>
      <Field
        id="shortDescription"
        label="Subtitle"
        aside={<LetterCount length={subtitle.length} max={200} />}
        error={errors.shortDescription?.message}
      >
        {(field) => (
          <Textarea
            {...field}
            rows={2}
            className="min-h-20"
            placeholder="Example: Compact RO system for restaurants, offices and small hotels"
            {...register("shortDescription")}
          />
        )}
      </Field>
    </FormSection>
  );
}

function ModelPhotos({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const { control, formState, getValues, setValue } = useFormContext<ModelValues>();
  const errors = formState.errors.images;
  const images = useWatch({ control, name: "images" });
  return (
    <FormSection
      title="Photos"
      icon={Images}
      summary={countOf(images.length, "photo", "No photos yet")}
      hint="First the complete system from the front. Then side views and the installation."
      isCollapsible
      startsOpen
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

function ModelLists() {
  const { control } = useFormContext<ModelValues>();
  const [features, rows] = useWatch({ control, name: ["features", "specifications"] });
  const hint = "Shown when a visitor presses View details.";
  return (
    <>
      <FormSection
        title="Features"
        icon={ListChecks}
        summary={countOf(features.length, "feature", "No features")}
        hint={hint}
        isCollapsible
      >
        <Controller
          control={control}
          name="features"
          render={({ field, fieldState }) => (
            <LinesField
              id="features"
              label="Key Features"
              placeholder="Example: Multi-stage filtration"
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error && "Use up to 30 lines of up to 200 letters."}
            />
          )}
        />
      </FormSection>
      <FormSection
        title="Technical Specifications"
        icon={Table2}
        summary={countOf(rows.length, "detail", "No details")}
        hint={hint}
        isCollapsible
      >
        <SpecificationsField />
      </FormSection>
    </>
  );
}
