"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { CardPreview } from "@/components/admin/card-preview";
import { FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { LinesField } from "@/components/admin/lines-field";
import { PlacesField } from "@/components/admin/places-field";
import { AddressField, BasicFields, PhotoFields } from "@/components/admin/shared-item-fields";
import { SpecificationsField } from "@/components/admin/specifications-field";
import { CapacityOptionsField } from "@/components/admin/product-list-fields";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ROUTES } from "@/config/routes";
import { saveProduct } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { productSchema, ProductValues } from "@/schemas/catalog";
import type { Product } from "@/types/catalog";

const rules = rulesFrom(() => import("@/schemas/catalog").then((module) => module.productSchema));

const EMPTY: Omit<Product, "id" | "seoTitle" | "seoDescription"> = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  images: [],
  categoryId: null,
  serviceId: null,
  capacityLabel: null,
  capacityMinLph: null,
  capacityMaxLph: null,
  features: [],
  specifications: [],
  applications: [],
  capacityOptions: [],
  faqs: [],
  sortOrder: 100,
  isPublished: false,
};

const emptyToNull = (value: unknown) => (value === "" ? null : value);
const numberOrNull = (value: unknown) => (value === "" || value === null ? null : Number(value));

interface ProductFormProps {
  product: Product | null;
  categories: { id: string; name: string }[];
  services: { id: string; name: string }[];
  /** The place of a new product: after all the others. */
  nextOrder: number;
  hasAi: boolean;
}

export function ProductForm({ product, categories, services, nextOrder, hasAi }: ProductFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof productSchema>, unknown, ProductValues>({
    resolver: rules,
    defaultValues: product ?? { ...EMPTY, sortOrder: nextOrder },
  });
  const { register, control } = form;
  const { errors } = form.formState;
  const saving = useSaveItem<ProductValues>({
    id: product?.id ?? null,
    listPath: ADMIN_ROUTES.products,
    save: saveProduct,
    onSaved: (values) => form.reset(values),
  });

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={product ? "Save changes" : "Add product"}
      isBusy={isUploading}
      preview={<CardPreview kind="product" />}
    >
      <BasicFields isNew={!product} noun="product" nameExample="Commercial RO Systems" hasAi={hasAi}>
        <Field
          id="categoryId"
          label="Category"
          hint="Its group on the Products page."
          error={errors.categoryId?.message}
        >
          {(field) => (
            <NativeSelect {...field} {...register("categoryId", { setValueAs: emptyToNull })}>
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
      </BasicFields>

      <PhotoFields noun="product" onBusyChange={setIsUploading} />

      <FormSection
        title="Where it is used (optional)"
        hint="Shown with a small picture for each place. Example: Hotels and resorts"
        isCollapsible
      >
        <Controller
          control={control}
          name="applications"
          render={({ field, fieldState }) => (
            <PlacesField
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error && "Choose up to 30 places."}
            />
          )}
        />
      </FormSection>

      <FormSection
        title="Key Features (optional)"
        hint="The first 3 also show at the top of the page."
        isCollapsible
      >
        <Controller
          control={control}
          name="features"
          render={({ field, fieldState }) => (
            <LinesField
              id="features"
              label="Key Features"
              example="Auto shut-off: stops when tank is full"
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error && "Use up to 30 lines of up to 200 letters."}
            />
          )}
        />
      </FormSection>

      <FormSection
        title="Technical Specifications (optional)"
        hint="Example: Recovery rate, 50 to 75%"
        isCollapsible
      >
        <SpecificationsField />
      </FormSection>

      <FormSection
        title="Capacity and sizes (optional)"
        hint="Shown on the card and on the product page, in litres per hour (LPH)."
        isCollapsible
      >
        <Field
          id="capacityLabel"
          label="Capacity shown to visitors"
          hint="Example: 50 to 500 LPH"
          error={errors.capacityLabel?.message}
        >
          {(field) => <Input {...field} {...register("capacityLabel")} />}
        </Field>
        <div>
          <p className="mb-3">For the size table on the page. Example: 50 and 500.</p>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <Field
              id="capacityMinLph"
              label="Smallest, litres per hour"
              error={errors.capacityMinLph?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  {...register("capacityMinLph", { setValueAs: numberOrNull })}
                />
              )}
            </Field>
            <Field
              id="capacityMaxLph"
              label="Largest, litres per hour"
              error={errors.capacityMaxLph?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  {...register("capacityMaxLph", { setValueAs: numberOrNull })}
                />
              )}
            </Field>
          </div>
        </div>
        <CapacityOptionsField />
      </FormSection>

      <FormSection
        title="Installation and support (optional)"
        hint="Shows the text of one of your services on this page."
        isCollapsible
      >
        <Field
          id="serviceId"
          label="Service to show"
          hint="Its text and list appear on the product page."
          error={errors.serviceId?.message}
        >
          {(field) => (
            <NativeSelect {...field} {...register("serviceId", { setValueAs: emptyToNull })}>
              <option value="">No service</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
      </FormSection>

      <AddressField isNew={!product} pathPrefix={ROUTES.products} />
    </ItemForm>
  );
}
