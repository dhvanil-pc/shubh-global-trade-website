"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import type { z } from "zod";
import { FormSection } from "@/components/admin/form-section";
import { LinesField } from "@/components/admin/lines-field";
import { SaveBar } from "@/components/admin/save-bar";
import { BasicFields, PhotoFields, SearchFields } from "@/components/admin/shared-item-fields";
import { useSaveItem } from "@/components/admin/use-save-item";
import { ROUTES } from "@/config/routes";
import { saveService } from "@/lib/admin/catalog-actions";
import { serviceSchema, type ServiceValues } from "@/schemas/catalog";
import type { Service } from "@/types/catalog";

const EMPTY: Omit<Service, "id"> = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  images: [],
  includes: [],
  suitedFor: [],
  seoTitle: null,
  seoDescription: null,
  sortOrder: 100,
  isPublished: false,
};

const LISTS = [
  { name: "includes", label: "What we do" },
  { name: "suitedFor", label: "Suitable for" },
] as const;

export function ServiceForm({ service }: { service: Service | null }) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof serviceSchema>, unknown, ServiceValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: service ?? EMPTY,
  });
  const { message, onValid, onInvalid } = useSaveItem(service?.id ?? null, ROUTES.adminServices, saveService);

  return (
    <FormProvider {...form}>
      <form method="post" noValidate onSubmit={form.handleSubmit(onValid, onInvalid)} className="space-y-6">
        <BasicFields isNew={!service} pathPrefix={ROUTES.services} />
        <PhotoFields onBusyChange={setIsUploading} />
        <FormSection title="Service details">
          {LISTS.map((list) => (
            <Controller
              key={list.name}
              control={form.control}
              name={list.name}
              render={({ field, fieldState }) => (
                <LinesField
                  id={list.name}
                  label={list.label}
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error && "Use up to 30 lines of up to 200 characters."}
                />
              )}
            />
          ))}
        </FormSection>
        <SearchFields />
        <SaveBar message={message} isBusy={isUploading} />
      </form>
    </FormProvider>
  );
}
