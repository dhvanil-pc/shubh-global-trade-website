"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import type { z } from "zod";
import { FormSection } from "@/components/admin/form-section";
import { LinesField } from "@/components/admin/lines-field";
import { SaveBar } from "@/components/admin/save-bar";
import { BasicFields, PhotoFields, SearchFields } from "@/components/admin/shared-item-fields";
import { SpecificationsField } from "@/components/admin/specifications-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ROUTES } from "@/config/routes";
import { saveProduct } from "@/lib/admin/catalog-actions";
import { productSchema, type ProductValues } from "@/schemas/catalog";
import type { Category, Product, Service } from "@/types/catalog";

const EMPTY: Omit<Product, "id"> = {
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
  seoTitle: null,
  seoDescription: null,
  sortOrder: 100,
  isPublished: false,
};

const emptyToNull = (value: unknown) => (value === "" ? null : value);
const numberOrNull = (value: unknown) => (value === "" || value === null ? null : Number(value));

interface ProductFormProps {
  product: Product | null;
  categories: Category[];
  services: Service[];
}

export function ProductForm({ product, categories, services }: ProductFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof productSchema>, unknown, ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product ?? EMPTY,
  });
  const { register, control, handleSubmit, formState } = form;
  const { errors } = formState;
  const { message, onValid, onInvalid } = useSaveItem(product?.id ?? null, ROUTES.adminProducts, saveProduct);

  return (
    <FormProvider {...form}>
      <form method="post" noValidate onSubmit={handleSubmit(onValid, onInvalid)} className="space-y-6">
        <BasicFields isNew={!product} pathPrefix={ROUTES.products}>
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="categoryId" label="Category" error={errors.categoryId?.message}>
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
            <Field id="serviceId" label="Related service" error={errors.serviceId?.message}>
              {(field) => (
                <NativeSelect {...field} {...register("serviceId", { setValueAs: emptyToNull })}>
                  <option value="">None</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
          </div>
        </BasicFields>

        <PhotoFields onBusyChange={setIsUploading} />

        <FormSection
          title="Capacity"
          hint="The lowest and highest LPH place the product on the homepage capacity chart. Leave them empty if LPH does not apply."
        >
          <Field
            id="capacityLabel"
            label="Capacity as shown to visitors"
            hint="For example 50 to 500 LPH."
            error={errors.capacityLabel?.message}
          >
            {(field) => <Input {...field} {...register("capacityLabel")} />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="capacityMinLph" label="Lowest LPH" error={errors.capacityMinLph?.message}>
              {(field) => (
                <Input
                  {...field}
                  type="number"
                  min={1}
                  {...register("capacityMinLph", { setValueAs: numberOrNull })}
                />
              )}
            </Field>
            <Field id="capacityMaxLph" label="Highest LPH" error={errors.capacityMaxLph?.message}>
              {(field) => (
                <Input
                  {...field}
                  type="number"
                  min={1}
                  {...register("capacityMaxLph", { setValueAs: numberOrNull })}
                />
              )}
            </Field>
          </div>
        </FormSection>

        <FormSection title="Specifications">
          <SpecificationsField />
        </FormSection>

        <FormSection title="Features and uses">
          <Controller
            control={control}
            name="features"
            render={({ field, fieldState }) => (
              <LinesField
                id="features"
                label="Features"
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error && "Use up to 30 lines of up to 200 characters."}
              />
            )}
          />
          <Controller
            control={control}
            name="applications"
            render={({ field, fieldState }) => (
              <LinesField
                id="applications"
                label="Where it is used"
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error && "Use up to 30 lines of up to 200 characters."}
              />
            )}
          />
        </FormSection>

        <SearchFields />
        <SaveBar message={message} isBusy={isUploading} />
      </form>
    </FormProvider>
  );
}
