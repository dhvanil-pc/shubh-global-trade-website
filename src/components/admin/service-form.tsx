"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { CardPreview } from "@/components/admin/card-preview";
import { FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { LinesField } from "@/components/admin/lines-field";
import { AddressField, BasicFields, PhotoFields } from "@/components/admin/shared-item-fields";
import { useSaveItem } from "@/components/admin/use-save-item";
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
}

export function ServiceForm({ service, nextOrder, hasAi }: ServiceFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof serviceSchema>, unknown, ServiceValues>({
    resolver: rules,
    defaultValues: service ?? { ...EMPTY, sortOrder: nextOrder },
  });
  const saving = useSaveItem<ServiceValues>({
    id: service?.id ?? null,
    listPath: ADMIN_ROUTES.services,
    save: saveService,
    onSaved: (values) => form.reset(values),
  });

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={service ? "Save changes" : "Add service"}
      isBusy={isUploading}
      preview={<CardPreview kind="service" />}
    >
      <BasicFields isNew={!service} noun="service" nameExample="Water softener service" hasAi={hasAi} />
      <PhotoFields noun="service" onBusyChange={setIsUploading} />
      <FormSection
        title="What the service covers (optional)"
        hint="What you do, and who it is for."
        isCollapsible
      >
        {LISTS.map((list) => (
          <Controller
            key={list.name}
            control={form.control}
            name={list.name}
            render={({ field, fieldState }) => (
              <LinesField
                id={list.name}
                label={list.label}
                example={list.example}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error && "Use up to 30 lines of up to 200 letters."}
              />
            )}
          />
        ))}
      </FormSection>
      <AddressField isNew={!service} pathPrefix={ROUTES.services} />
    </ItemForm>
  );
}
