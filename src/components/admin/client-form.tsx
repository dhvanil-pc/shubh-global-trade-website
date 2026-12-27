"use client";

import { Building2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { FieldRow, FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { Empty, LivePreview } from "@/components/admin/live-preview";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ADMIN_ROUTES } from "@/config/admin";
import { saveClient } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import { logoWidth } from "@/lib/site/logo-size";
import type { clientSchema, ClientValues } from "@/schemas/site";
import type { Client } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.clientSchema));

type ClientInput = z.input<typeof clientSchema>;

interface ClientFormProps {
  client: Client | null;
  /** The place of a new client: after all the others. */
  nextOrder: number;
}

export function ClientForm({ client, nextOrder }: ClientFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<ClientInput, unknown, ClientValues>({
    resolver: rules,
    shouldFocusError: false,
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
  const isNew = !client;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={isNew ? "Add client" : "Save changes"}
      isNew={isNew}
      isBusy={isUploading}
      listHref={ADMIN_ROUTES.clients}
      preview={<ClientPreview isNew={isNew} />}
    >
      <FormSection title="Client" icon={Building2}>
        <FieldRow>
          <Field id="name" label="Name of the client" error={errors.name?.message} isRequired>
            {(field) => <Input {...field} placeholder="Example: Kishor Classes" {...register("name")} />}
          </Field>
          <Field id="detail" label="Second line" error={errors.detail?.message}>
            {(field) => <Input {...field} placeholder="Example: Gandhinagar" {...register("detail")} />}
          </Field>
        </FieldRow>
        <fieldset>
          <legend className="font-medium">
            Logo{" "}
            <span aria-hidden className="text-error">
              *
            </span>
          </legend>
          <p className="mt-1.5 mb-3 text-sm text-slate">
            Use the client&apos;s own logo, and ask them first if you may show it.
          </p>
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
        </fieldset>
      </FormSection>
    </ItemForm>
  );
}

/** The logo in the size it gets on the homepage, on the same white ground. */
function ClientPreview({ isNew }: { isNew: boolean }) {
  const { control } = useFormContext<ClientInput>();
  const [logo, name, detail, isPublished] = useWatch({
    control,
    name: ["logo", "name", "detail", "isPublished"],
  });
  return (
    <LivePreview hint="The logo on your homepage, in its real size." isNew={isNew} isPublished={isPublished}>
      {() => (
        <div className="rounded-control border border-line px-4 py-7 text-center wrap-anywhere">
          <div className="flex h-20 items-center justify-center">
            {logo ? (
              <Image
                src={logo.src}
                alt=""
                width={logo.width}
                height={logo.height}
                sizes="170px"
                className="h-auto max-h-full max-w-full object-contain"
                style={{ width: logoWidth(logo) }}
              />
            ) : (
              <Empty>Your logo shows here.</Empty>
            )}
          </div>
          <p className="mt-2.5 text-[0.9375rem] leading-snug text-slate">
            {name || "Name of the client"}
            {detail && <span className="mt-0.5 block text-sm">{detail}</span>}
          </p>
        </div>
      )}
    </LivePreview>
  );
}
