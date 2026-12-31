"use client";

import {
  Gauge,
  ListChecks,
  MessageCircleQuestion,
  Plus,
  SlidersHorizontal,
  Table2,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { AdminLink } from "@/components/admin/admin-link";
import { CardPreview } from "@/components/admin/card-preview";
import { countOf, FieldRow, FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { LinesField } from "@/components/admin/lines-field";
import { Thumbnail } from "@/components/admin/lists/list-row";
import { PlacesField } from "@/components/admin/places-field";
import { CapacityOptionsField } from "@/components/admin/product-list-fields";
import { QuestionsField } from "@/components/admin/questions-field";
import {
  AddressField,
  BasicFields,
  DescriptionField,
  PhotoFields,
} from "@/components/admin/shared-item-fields";
import { SpecificationsField } from "@/components/admin/specifications-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ADMIN_ROUTES } from "@/config/admin";
import { ROUTES } from "@/config/routes";
import { saveProduct } from "@/lib/admin/item-actions";
import type { OwnModel } from "@/lib/admin/queries";
import { rulesFrom } from "@/lib/form-rules";
import type { productSchema, ProductValues } from "@/schemas/catalog";
import type { Product } from "@/types/catalog";

const rules = rulesFrom(() => import("@/schemas/catalog").then((module) => module.productSchema));

const EMPTY: Omit<Product, "id" | "seoTitle" | "seoDescription"> = {
  name: "",
  slug: "",
  categoryId: null,
  serviceId: null,
  capacityLabel: null,
  capacityMinLph: null,
  capacityMaxLph: null,
  shortDescription: "",
  description: "",
  images: [],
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

interface Named {
  id: string;
  name: string;
}

interface ProductFormProps {
  product: Product | null;
  /** The models of this product, also the hidden ones. */
  models?: OwnModel[];
  categories: Named[];
  services: Named[];
  /** The place of a new product: after all the others. */
  nextOrder: number;
  hasAi: boolean;
  companyName: string;
}

export function ProductForm(props: ProductFormProps) {
  const { product, models = [], categories, services, nextOrder, hasAi, companyName } = props;
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof productSchema>, unknown, ProductValues>({
    resolver: rules,
    shouldFocusError: false,
    defaultValues: product ?? { ...EMPTY, sortOrder: nextOrder },
  });
  const saving = useSaveItem({
    form,
    id: product?.id ?? null,
    listPath: ADMIN_ROUTES.products,
    save: saveProduct,
  });
  const isNew = !product;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={isNew ? "Add product" : "Save changes"}
      isNew={isNew}
      isBusy={isUploading}
      listHref={ADMIN_ROUTES.products}
      preview={<CardPreview kind="product" isNew={isNew} />}
    >
      <BasicFields isNew={isNew} noun="product" hasAi={hasAi} />
      <CategoryAndCapacity categories={categories} />
      <PhotoFields noun="product" onBusyChange={setIsUploading} />
      <DescriptionField noun="product" />
      <FeaturesAndUses />
      <Specifications />
      <Questions />
      {product && <Models product={product} models={models} />}
      <SupportService services={services} />
      <AddressField
        noun="product"
        isNew={isNew}
        pathPrefix={ROUTES.products}
        companyName={companyName}
        seo={product && { id: product.id, title: product.seoTitle, description: product.seoDescription }}
      />
    </ItemForm>
  );
}

function CategoryAndCapacity({ categories }: { categories: Named[] }) {
  const { register, control, formState } = useFormContext<ProductValues>();
  const { errors } = formState;
  const [categoryId, capacity] = useWatch({ control, name: ["categoryId", "capacityLabel"] });
  const category = categories.find(({ id }) => id === categoryId)?.name ?? "No category";
  return (
    <FormSection
      title="Category and Capacity"
      icon={Gauge}
      summary={[category, capacity].filter(Boolean).join(", ")}
      isCollapsible
    >
      <FieldRow>
        <Field id="categoryId" label="Category" error={errors.categoryId?.message}>
          {(field) => (
            <NativeSelect {...field} {...register("categoryId", { setValueAs: emptyToNull })}>
              <option value="">No category</option>
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field id="capacityLabel" label="Capacity shown to visitors" error={errors.capacityLabel?.message}>
          {(field) => (
            <Input {...field} placeholder="Example: 50 to 500 LPH" {...register("capacityLabel")} />
          )}
        </Field>
      </FieldRow>
      <FieldRow>
        <Field id="capacityMinLph" label="Smallest, litres per hour" error={errors.capacityMinLph?.message}>
          {(field) => (
            <Input
              {...field}
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="Example: 50"
              {...register("capacityMinLph", { setValueAs: numberOrNull })}
            />
          )}
        </Field>
        <Field id="capacityMaxLph" label="Largest, litres per hour" error={errors.capacityMaxLph?.message}>
          {(field) => (
            <Input
              {...field}
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="Example: 500"
              {...register("capacityMaxLph", { setValueAs: numberOrNull })}
            />
          )}
        </Field>
      </FieldRow>
      <CapacityOptionsField />
    </FormSection>
  );
}

function FeaturesAndUses() {
  const { control } = useFormContext<ProductValues>();
  const [features, applications] = useWatch({ control, name: ["features", "applications"] });
  return (
    <FormSection
      title="Features and Applications"
      icon={ListChecks}
      summary={`${countOf(features.length, "feature", "No features")}, ${countOf(applications.length, "place", "no places")}`}
      isCollapsible
    >
      <Controller
        control={control}
        name="features"
        render={({ field, fieldState }) => (
          <LinesField
            id="features"
            label="Key Features"
            hint="One on each line. The first 3 also show at the top of the page."
            placeholder={"Example: Auto shut-off: stops when tank is full"}
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error && "Use up to 30 lines of up to 200 letters."}
          />
        )}
      />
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
  );
}

function Specifications() {
  const { control } = useFormContext<ProductValues>();
  const rows = useWatch({ control, name: "specifications" });
  return (
    <FormSection
      title="Technical Specifications"
      icon={Table2}
      summary={countOf(rows.length, "detail", "No details")}
      isCollapsible
    >
      <SpecificationsField />
    </FormSection>
  );
}

function Questions() {
  const { control } = useFormContext<ProductValues>();
  const rows = useWatch({ control, name: "faqs" });
  return (
    <FormSection
      title="Questions about this Product"
      icon={MessageCircleQuestion}
      summary={countOf(rows.length, "question", "No questions")}
      hint="They show on this product's page only. General questions belong under FAQs in the menu."
      isCollapsible
    >
      <QuestionsField example="Can it be fitted under the kitchen counter?" />
    </FormSection>
  );
}

/** The models have pages of their own. From here they are one press away. */
function Models({ product, models }: { product: Product; models: OwnModel[] }) {
  return (
    <FormSection
      title="Product Models"
      icon={SlidersHorizontal}
      summary={countOf(models.length, "model", "No models")}
      hint="Visitors see them under Product Range on this product's page."
      isCollapsible
    >
      {models.length > 0 && (
        <ul className="divide-y divide-line rounded-control border border-line">
          {models.map((model) => (
            <li key={model.id}>
              <AdminLink
                href={`${ADMIN_ROUTES.models}/${model.id}`}
                className="group flex items-center gap-3 p-2.5 transition-colors duration-150 hover:bg-canvas"
              >
                <Thumbnail image={model.image} className="size-12" />
                <span className="min-w-0 grow">
                  <span className="block leading-snug font-semibold text-navy transition-colors duration-150 group-hover:text-blue">
                    {model.name}
                  </span>
                  {model.capacity && <span className="figures text-slate">{model.capacity}</span>}
                </span>
                <span className={model.isPublished ? "text-blue" : "text-slate"}>
                  {model.isPublished ? "On website" : "Hidden"}
                </span>
              </AdminLink>
            </li>
          ))}
        </ul>
      )}
      <Button asChild variant="outline" size="sm">
        <AdminLink href={`${ADMIN_ROUTES.models}/new?product=${product.id}`}>
          <Plus aria-hidden />
          Add model
        </AdminLink>
      </Button>
    </FormSection>
  );
}

function SupportService({ services }: { services: Named[] }) {
  const { register, control, formState } = useFormContext<ProductValues>();
  const serviceId = useWatch({ control, name: "serviceId" });
  return (
    <FormSection
      title="Installation and Support"
      icon={Wrench}
      summary={services.find(({ id }) => id === serviceId)?.name ?? "No service"}
      isCollapsible
    >
      <Field
        id="serviceId"
        label="Service to show"
        hint="Its text and list appear on the product page."
        error={formState.errors.serviceId?.message}
      >
        {(field) => (
          <NativeSelect {...field} {...register("serviceId", { setValueAs: emptyToNull })}>
            <option value="">No service</option>
            {services.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
    </FormSection>
  );
}
