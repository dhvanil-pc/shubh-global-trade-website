"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { saveClient } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { clientSchema, ClientValues } from "@/schemas/site";
import type { Client } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.clientSchema));

interface ClientFormProps {
  client: Client | null;
  /** The place of a new client: after all the others. */
  nextOrder: number;
}

export function ClientForm({ client, nextOrder }: ClientFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof clientSchema>, unknown, ClientValues>({
    resolver: rules,
    defaultValues: client ?? {
      name: "",
      detail: null,
      logo: null,
      sortOrder: nextOrder,
      isPublished: false,
    },
  });
  const saving = useSaveItem<ClientValues>({
    id: client?.id ?? null,
    listPath: ADMIN_ROUTES.clients,
    save: saveClient,
    onSaved: (values) => form.reset(values),
  });
  const { register, control, setValue } = form;
  const { errors } = form.formState;

  return (
    <ItemForm form={form} saving={saving} label={client ? "Save changes" : "Add client"} isBusy={isUploading}>
      <FormSection title="Name">
        <Field
          id="name"
          label="Name of the client"
          hint="Example: Kishor Classes"
          error={errors.name?.message}
        >
          {(field) => <Input {...field} {...register("name")} />}
        </Field>
        <Field
          id="detail"
          label="Second line (optional)"
          hint="Small words under the name, for example the place."
          error={errors.detail?.message}
        >
          {(field) => <Input {...field} {...register("detail")} />}
        </Field>
      </FormSection>
      <FormSection title="Logo" hint="Use the client's own logo, and ask them first if you may show it.">
        <Controller
          control={control}
          name="logo"
          render={({ field }) => (
            <SizedPhotoField
              value={field.value}
              kind="logo"
              error={errors.logo?.message}
              onChange={(logo) =>
                setValue("logo", logo, { shouldDirty: true, shouldValidate: Boolean(errors.logo) })
              }
              onBusyChange={setIsUploading}
            />
          )}
        />
      </FormSection>
    </ItemForm>
  );
}
