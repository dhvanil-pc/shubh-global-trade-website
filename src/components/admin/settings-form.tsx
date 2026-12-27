"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { EmailsField } from "@/components/admin/emails-field";
import { FoldedSection } from "@/components/admin/form-section";
import { HoursField } from "@/components/admin/hours-field";
import { ItemForm } from "@/components/admin/item-form";
import { LinesField } from "@/components/admin/lines-field";
import { MenusField } from "@/components/admin/menus-field";
import { useSaving } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveSettings } from "@/lib/admin/settings-actions";
import { formatPhone } from "@/lib/site/contact";
import { rulesFrom } from "@/lib/form-rules";
import type { settingsSchema, SettingsValues } from "@/schemas/site";
import { WEEK, type SiteSettings } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.settingsSchema));

type SettingsInput = z.input<typeof settingsSchema>;

/** Phone numbers are shown with spaces. They are stored without. */
const toForm = (settings: SiteSettings): SettingsInput => ({
  ...settings,
  phone: formatPhone(settings.phone),
  phoneSecondary: settings.phoneSecondary && formatPhone(settings.phoneSecondary),
  whatsappNumber: formatPhone(settings.whatsappNumber),
  hours: Object.fromEntries(WEEK.map((day) => [day, settings.hours[day] ?? null])) as SettingsInput["hours"],
});

interface TextSetting {
  name: Exclude<keyof SettingsInput, "hours" | "areasServed" | "inquiryEmails" | "hiddenMenus">;
  label: string;
  hint?: string;
  type?: "tel" | "email";
  isLong?: boolean;
}

const BUSINESS: TextSetting[] = [
  { name: "companyName", label: "Business name", hint: "Example: Shubh Global Trade" },
  { name: "phone", label: "Main phone number", hint: "Every Call button uses this number.", type: "tel" },
  {
    name: "phoneSecondary",
    label: "Second phone number (optional)",
    hint: "Shown under the main number.",
    type: "tel",
  },
  { name: "email", label: "Email address", hint: "Shown to visitors.", type: "email" },
];

const WHATSAPP: TextSetting[] = [
  {
    name: "whatsappNumber",
    label: "WhatsApp number",
    hint: "Every WhatsApp button uses this number.",
    type: "tel",
  },
  {
    name: "whatsappMessage",
    label: "First WhatsApp message (optional)",
    hint: "These words are filled in for the visitor. They can change them before sending.",
    isLong: true,
  },
];

const ADDRESS: TextSetting[] = [
  { name: "street", label: "Address", hint: "End with the area. Example: Sargasan", isLong: true },
  { name: "city", label: "City" },
  { name: "region", label: "State" },
  { name: "postalCode", label: "PIN code" },
  {
    name: "mapEmbedUrl",
    label: "Google map (optional)",
    hint: "In Google Maps, open your shop. Press Share, then Embed a map, then Copy HTML. Paste it here.",
    isLong: true,
  },
];

const SOCIAL: TextSetting[] = [
  {
    name: "instagramUrl",
    label: "Instagram (optional)",
    hint: "Example: instagram.com/shubhglobaltrade",
  },
  { name: "facebookUrl", label: "Facebook (optional)", hint: "Example: facebook.com/yourpage" },
];

/** The fields of each section, so that one with a mistake can be opened. */
const SECTIONS = {
  business: [
    ...BUSINESS.map(({ name }) => name),
    ...ADDRESS.map(({ name }) => name),
    "hours",
    "areasServed",
    ...SOCIAL.map(({ name }) => name),
    ...WHATSAPP.map(({ name }) => name),
    "inquiryEmails",
  ],
  menu: ["hiddenMenus"],
} satisfies Record<string, (keyof SettingsInput)[]>;

type SectionKey = keyof typeof SECTIONS;

/** A part of a long section, set apart by a strong line and its own name. */
function Part({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4 border-t-2 border-navy pt-5 first:border-t-0 first:pt-0 [&:not(:first-child)]:mt-10">
      <div>
        <h3 className="text-h3">{title}</h3>
        <p className="mt-1 max-w-[60ch] text-slate">{hint}</p>
      </div>
      {children}
    </div>
  );
}

interface SettingsFormProps {
  settings: SiteSettings;
  /** False until the email service is connected. Then the form says that no email goes out. */
  hasEmail: boolean;
}

export function SettingsForm({ settings, hasEmail }: SettingsFormProps) {
  const form = useForm<SettingsInput, unknown, SettingsValues>({
    resolver: rules,
    defaultValues: toForm(settings),
  });
  const saving = useSaving<SettingsValues>(async (values) => {
    const result = await saveSettings(values);
    if (!result.ok) return { ok: false, text: result.message };
    form.reset(toForm(values));
    return { ok: true, text: "Saved. The whole website shows the new details now." };
  });

  // Every section starts closed, so the page is short.
  const [open, setOpen] = useState<Partial<Record<SectionKey, boolean>>>({});
  const section = (key: SectionKey) => ({
    isOpen: open[key] ?? false,
    onOpenChange: (isOpen: boolean) => setOpen((current) => ({ ...current, [key]: isOpen })),
  });
  const onInvalid: typeof saving.onInvalid = (errors) => {
    const wrong = (Object.keys(SECTIONS) as SectionKey[]).filter((key) =>
      SECTIONS[key].some((name) => errors[name]),
    );
    setOpen((current) => ({ ...current, ...Object.fromEntries(wrong.map((key) => [key, true])) }));
    saving.onInvalid(errors);
  };

  const fields = (list: TextSetting[]) =>
    list.map(({ name, label, hint, type, isLong }) => (
      <Field
        key={name}
        id={name}
        label={label}
        hint={hint}
        error={form.formState.errors[name]?.message}
        className={isLong ? "sm:col-span-2" : undefined}
      >
        {(control) =>
          isLong ? (
            <Textarea {...control} rows={2} className="min-h-20" {...form.register(name)} />
          ) : (
            <Input {...control} type={type ?? "text"} {...form.register(name)} />
          )
        }
      </Field>
    ));
  const grid = "grid items-end gap-x-5 gap-y-6 sm:grid-cols-2";

  return (
    <ItemForm
      form={form}
      saving={{ ...saving, onInvalid }}
      label="Save changes"
      hasSwitch={false}
      hasSaveBar={Object.values(open).some(Boolean) || form.formState.isDirty || saving.message !== null}
    >
      <FoldedSection
        {...section("business")}
        title="Business details"
        hint="Phone, WhatsApp, email, address, opening hours, where you work and social media."
      >
        <Part
          title="Phone, email and WhatsApp"
          hint="How people reach you, and where their enquiries are emailed."
        >
          <div className={grid}>{fields([...BUSINESS, ...WHATSAPP])}</div>
          <div className="space-y-4 border-t border-line pt-5">
            <h4 className="font-semibold text-navy">Enquiry emails</h4>
            <p className="max-w-[60ch] text-slate">
              {hasEmail
                ? "Every new enquiry is also sent to these addresses. Leave this empty to use the email address above. Visitors never see them."
                : "Sending emails is not set up yet. Until then, read new enquiries under Enquiries. You can already add the addresses."}
            </p>
            <Controller
              control={form.control}
              name="inquiryEmails"
              render={({ field }) => (
                <EmailsField
                  value={field.value}
                  onChange={field.onChange}
                  errors={field.value.map(
                    (_, index) => form.formState.errors.inquiryEmails?.[index]?.message,
                  )}
                  max={3}
                />
              )}
            />
          </div>
        </Part>
        <Part
          title="Address and map"
          hint="Where your shop is. The website shows it with a Get directions link."
        >
          <div className={grid}>{fields(ADDRESS)}</div>
        </Part>
        <Part
          title="Opening hours"
          hint="Turn a day off when the shop is closed. Days with the same times are shown as one line."
        >
          <HoursField />
        </Part>
        <Part title="Where you work" hint="The places you serve. Put the largest area last.">
          <Controller
            control={form.control}
            name="areasServed"
            render={({ field, fieldState }) => (
              <LinesField
                id="areasServed"
                label="Places"
                example="Ahmedabad"
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error && "Write 1 to 12 places, one on each line."}
              />
            )}
          />
        </Part>
        <Part title="Social media" hint="Leave a box empty to take its button off the website.">
          <div className={grid}>{fields(SOCIAL)}</div>
        </Part>
      </FoldedSection>
      <FoldedSection
        {...section("menu")}
        title="Admin menu"
        hint="Turn off a menu you do not use. Nothing is deleted, and the website stays the same. Dashboard, Website Settings and your profile always stay."
      >
        <Controller
          control={form.control}
          name="hiddenMenus"
          render={({ field }) => <MenusField hidden={field.value} onChange={field.onChange} />}
        />
      </FoldedSection>
    </ItemForm>
  );
}
