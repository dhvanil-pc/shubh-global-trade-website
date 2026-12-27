"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { ModelPreview } from "@/components/admin/card-preview";
import { FormSection } from "@/components/admin/form-section";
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

interface ModelFormProps {
  model: ProductModel | null;
  products: { id: string; name: string }[];
  /** The place of a new model: after all the others. */
  nextOrder: number;
  hasAi: boolean;
}

export function ModelForm({ model, products, nextOrder, hasAi }: ModelFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof modelSchema>, unknown, ModelValues>({
    resolver: rules,
    defaultValues: model ?? { ...EMPTY, sortOrder: nextOrder },
  });
  const { register, control, getValues, setValue } = form;
  const { errors } = form.formState;
  const saving = useSaveItem<ModelValues>({
    id: model?.id ?? null,
    listPath: ADMIN_ROUTES.models,
    save: saveModel,
    onSaved: (values) => form.reset(values),
  });

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={model ? "Save changes" : "Add model"}
      isBusy={isUploading}
      preview={<ModelPreview />}
    >
      <FormSection title="Model details" isCollapsible startsOpen>
        <Field
          id="productId"
          label="Product"
          hint="This model shows on the page of this product. Example: Commercial RO Systems"
          error={errors.productId?.message}
        >
          {(field) => (
            <NativeSelect {...field} {...register("productId")}>
              <option value="">Choose a product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field
          id="name"
          label="Name of the model"
          hint="Example: 100 LPH Commercial RO System"
          error={errors.name?.message}
        >
          {(field) => <Input {...field} {...register("name")} />}
        </Field>
        {hasAi && <WriteWithAi kind="model" />}
        <Field
          id="shortDescription"
          label="Subtitle (optional)"
          hint="Example: Compact RO system suitable for restaurants, offices and small hotels."
          error={errors.shortDescription?.message}
        >
          {(field) => <Textarea {...field} rows={3} className="min-h-24" {...register("shortDescription")} />}
        </Field>
        <Field
          id="capacity"
          label="Capacity (optional)"
          hint="Example: 100 LPH"
          error={errors.capacity?.message}
        >
          {(field) => <Input {...field} {...register("capacity")} />}
        </Field>
        <Field id="price" label="Price (optional)" hint="Example: ₹45,000" error={errors.price?.message}>
          {(field) => <Input {...field} {...register("price")} />}
        </Field>
      </FormSection>

      <FormSection
        title="Photos (optional)"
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
                (_, index) => errors.images?.[index]?.alt?.message ?? errors.images?.[index]?.src?.message,
              )}
              onChange={field.onChange}
              onAdd={(image) => setValue("images", [...getValues("images"), image], { shouldDirty: true })}
              onBusyChange={setIsUploading}
            />
          )}
        />
      </FormSection>

      <FormSection
        title="Key Features (optional)"
        hint="Shown when a visitor presses View details."
        isCollapsible
      >
        <Controller
          control={control}
          name="features"
          render={({ field, fieldState }) => (
            <LinesField
              id="features"
              label="Key Features"
              example="Multi-stage filtration"
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error && "Use up to 30 lines of up to 200 letters."}
            />
          )}
        />
      </FormSection>

      <FormSection
        title="Technical Specifications (optional)"
        hint="Example: Operating pressure, 50 to 80 PSI"
        isCollapsible
      >
        <SpecificationsField />
      </FormSection>
    </ItemForm>
  );
}
