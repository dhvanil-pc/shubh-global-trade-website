"use client";

import { ListChecks } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { CardPreview } from "@/components/admin/card-preview";
import { countOf, FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { LinesField } from "@/components/admin/lines-field";
import {
  AddressField,
  BasicFields,
  DescriptionField,
  PhotoFields,
} from "@/components/admin/shared-item-fields";
import { useSaveItem } from "@/components/admin/use-save-item";
import { ADMIN_ROUTES } from "@/config/admin";
import { ROUTES } from "@/config/routes";
import { saveService } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { serviceSchema, ServiceValues } from "@/schemas/catalog";
import type { Service } from "@/types/catalog";

const rules = rulesFrom(() => import("@/schemas/catalog").then((module) => module.serviceSchema));

const EMPTY: Omit<Service, "id" | "seoTitle" | "seoDescription"> = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  images: [],
  includes: [],
  suitedFor: [],
  sortOrder: 100,
  isPublished: false,
};

const LISTS = [
  { name: "includes", label: "What we do", example: "Filter and membrane change" },
  { name: "suitedFor", label: "Suitable for", example: "Homes and flats" },
] as const;

interface ServiceFormProps {
  service: Service | null;
  /** The place of a new service: after all the others. */
  nextOrder: number;
  hasAi: boolean;
  companyName: string;
}

export function ServiceForm({ service, nextOrder, hasAi, companyName }: ServiceFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof serviceSchema>, unknown, ServiceValues>({
    resolver: rules,
    shouldFocusError: false,
    defaultValues: service ?? { ...EMPTY, sortOrder: nextOrder },
  });
  const saving = useSaveItem<ServiceValues>({
    id: service?.id ?? null,
    listPath: ADMIN_ROUTES.services,
    save: saveService,
    onSaved: (values) => form.reset(values),
  });
  const isNew = !service;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={isNew ? "Add service" : "Save changes"}
      isNew={isNew}
      isBusy={isUploading}
      listHref={ADMIN_ROUTES.services}
      preview={<CardPreview kind="service" isNew={isNew} />}
    >
      <BasicFields isNew={isNew} noun="service" hasAi={hasAi} />
      <PhotoFields noun="service" onBusyChange={setIsUploading} />
      <DescriptionField noun="service" />
      <Coverage />
      <AddressField
        noun="service"
        isNew={isNew}
        pathPrefix={ROUTES.services}
        companyName={companyName}
        seo={service && { id: service.id, title: service.seoTitle, description: service.seoDescription }}
      />
    </ItemForm>
  );
}

function Coverage() {
  const { control } = useFormContext<ServiceValues>();
  const [includes, suitedFor] = useWatch({ control, name: ["includes", "suitedFor"] });
  return (
    <FormSection
      title="What the Service Covers"
      icon={ListChecks}
      summary={`${countOf(includes.length, "job", "No jobs")}, ${countOf(suitedFor.length, "place", "no places")}`}
      isCollapsible
    >
      {LISTS.map((list) => (
        <Controller
          key={list.name}
          control={control}
          name={list.name}
          render={({ field, fieldState }) => (
            <LinesField
              id={list.name}
              label={list.label}
              placeholder={`Example: ${list.example}`}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error && "Use up to 30 lines of up to 200 letters."}
            />
          )}
        />
      ))}
    </FormSection>
  );
}
