"use client";

import { Building2, Clock, LayoutList, MapPin, Phone, Share2, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { EmailsField } from "@/components/admin/emails-field";
import { countOf, FieldRow, FormSection } from "@/components/admin/form-section";
import { HoursField } from "@/components/admin/hours-field";
import { ItemForm } from "@/components/admin/item-form";
import { keepTyping } from "@/components/admin/keep-typing";
import { LinesField } from "@/components/admin/lines-field";
import { MenusField } from "@/components/admin/menus-field";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { useSaving } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { OPTIONAL_MENUS } from "@/config/admin";
import { isFirstLogo, logoOnDarkFor } from "@/config/logo";
import { saveSettings } from "@/lib/admin/settings-actions";
import { rulesFrom } from "@/lib/form-rules";
import { formatPhone, openingRows } from "@/lib/site/contact";
import type { settingsSchema, SettingsValues } from "@/schemas/site";
import { WEEK, type SiteSettings } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.settingsSchema));

type SettingsInput = z.input<typeof settingsSchema>;

/** Phone numbers are shown with spaces. They are stored without. */
const toForm = (settings: SiteSettings): SettingsInput => ({
  ...settings,
  logoOnDark: logoOnDarkFor(settings.logo, settings.logoOnDark),
  phone: formatPhone(settings.phone),
  phoneSecondary: settings.phoneSecondary && formatPhone(settings.phoneSecondary),
  whatsappNumber: formatPhone(settings.whatsappNumber),
  hours: Object.fromEntries(WEEK.map((day) => [day, settings.hours[day] ?? null])) as SettingsInput["hours"],
});

interface SettingsFormProps {
  settings: SiteSettings;
  /** False until the email service is connected. Then the form says that no email goes out. */
  hasEmail: boolean;
}

/** All business details in one form. Every section is closed at first and shows what is in it. */
export function SettingsForm({ settings, hasEmail }: SettingsFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<SettingsInput, unknown, SettingsValues>({
    resolver: rules,
    shouldFocusError: false,
    defaultValues: toForm(settings),
  });
  const saving = useSaving<SettingsValues>(async (values) => {
    const startFrom = keepTyping(form);
    const result = await saveSettings(values);
    if (!result.ok) return { ok: false, text: result.message };
    startFrom(toForm(values));
    return { ok: true, text: "Saved. The whole website shows the new details now." };
  });

  return (
    <ItemForm form={form} saving={saving} label="Save changes" hasSwitch={false} isBusy={isUploading}>
      <Group title="Public website" hint="Visitors see these details on every page.">
        <Business onBusyChange={setIsUploading} />
        <Contact hasEmail={hasEmail} />
        <Address />
        <Hours />
        <Social />
      </Group>
      <Group title="Admin panel only" hint="Only you see this. The website stays the same.">
        <Menus />
      </Group>
    </ItemForm>
  );
}

/** What visitors see, and what only concerns the panel, kept apart by a heading of its own. */
function Group({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title} className="space-y-3 not-first:pt-3">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-semibold text-navy">{title}</span>
        <span className="text-slate">{hint}</span>
      </p>
      {children}
    </div>
  );
}

const useSettings = () => useFormContext<SettingsInput>();

interface TextProps {
  name: Exclude<
    keyof SettingsInput,
    "logo" | "logoOnDark" | "hours" | "areasServed" | "inquiryEmails" | "hiddenMenus"
  >;
  label: string;
  hint?: string;
  placeholder?: string;
  type?: "tel" | "email" | "url";
  inputMode?: "numeric";
  isRequired?: boolean;
  isLong?: boolean;
}

function Text({ name, label, hint, isRequired, isLong, ...input }: TextProps) {
  const { register, formState } = useSettings();
  return (
    <Field
      id={name}
      label={label}
      hint={hint}
      isRequired={isRequired}
      error={formState.errors[name]?.message}
    >
      {(field) =>
        isLong ? (
          <Textarea
            {...field}
            rows={2}
            className="min-h-20"
            placeholder={input.placeholder}
            {...register(name)}
          />
        ) : (
          <Input {...field} {...input} {...register(name)} />
        )
      }
    </Field>
  );
}

interface SectionProps {
  title: string;
  icon: LucideIcon;
  /** What is in it now, so nobody opens a section only to look. */
  summary: string;
  hint?: string;
  children: React.ReactNode;
}

const Section = (props: SectionProps) => <FormSection {...props} isCollapsible />;

function Business({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const name = useWatch<SettingsInput, "companyName">({ name: "companyName" });
  return (
    <Section title="Business Information" icon={Building2} summary={name || "No name yet"}>
      <Text
        name="companyName"
        label="Business name"
        hint="Shown at the bottom of every page and in Google."
        placeholder="Example: Shubh Global Trade"
        isRequired
      />
      <Logos onBusyChange={onBusyChange} />
    </Section>
  );
}

/** One logo for the website and the panel. The second box is only for the blue parts, and may stay empty. */
function Logos({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const { control, setValue } = useSettings();
  const [logo, logoOnDark] = useWatch({ control, name: ["logo", "logoOnDark"] });
  return (
    <div className="grid gap-x-8 gap-y-5 border-t border-line pt-4 xl:grid-cols-2">
      <fieldset className="min-w-0">
        <legend className="font-medium">Company logo</legend>
        <p className="mt-1 mb-3 text-sm text-slate">
          Shown at the top of the website, in this panel and in Google.
        </p>
        <SizedPhotoField
          value={logo}
          kind="logo"
          name="company logo"
          isRemovable={!isFirstLogo(logo)}
          onChange={(next) => {
            setValue("logo", next, { shouldDirty: true });
            // The white letters of the first logo do not belong to another one.
            if (isFirstLogo(logoOnDark)) setValue("logoOnDark", null, { shouldDirty: true });
          }}
          onBusyChange={onBusyChange}
        />
      </fieldset>
      <fieldset className="min-w-0">
        <legend className="font-medium">Logo for blue backgrounds</legend>
        <p className="mt-1 mb-3 text-sm text-slate">
          The same logo with white letters, for the bottom of the website and this menu. Without one, your
          company logo stands there on a small white card.
        </p>
        <SizedPhotoField
          value={logoOnDark}
          kind="logo"
          name="logo for blue backgrounds"
          isOnDark
          isRemovable={!isFirstLogo(logoOnDark)}
          onChange={(next) => setValue("logoOnDark", next, { shouldDirty: true })}
          onBusyChange={onBusyChange}
        />
      </fieldset>
    </div>
  );
}

function Contact({ hasEmail }: { hasEmail: boolean }) {
  const { control, formState } = useSettings();
  const [phone, email] = useWatch({ control, name: ["phone", "email"] });
  return (
    <Section
      title="Contact Details"
      icon={Phone}
      summary={[phone, email].filter(Boolean).join(", ") || "Empty"}
    >
      <FieldRow>
        <Text
          name="phone"
          label="Main phone number"
          hint="Every Call button uses it."
          type="tel"
          placeholder="Example: 98988 17740"
          isRequired
        />
        <Text
          name="phoneSecondary"
          label="Second phone number"
          hint="Shown under the main number."
          type="tel"
        />
        <Text
          name="whatsappNumber"
          label="WhatsApp number"
          hint="Every WhatsApp button uses it."
          type="tel"
          isRequired
        />
        <Text name="email" label="Email address" hint="Shown to visitors." type="email" isRequired />
      </FieldRow>
      <Text
        name="whatsappMessage"
        label="First WhatsApp message"
        hint="Filled in for the visitor, who can change it before sending."
        isLong
      />
      <div className="space-y-3 border-t border-line pt-4">
        <div>
          <h3 className="text-base font-semibold text-navy">Send new enquiries to</h3>
          <p className="mt-0.5 max-w-[75ch] text-sm text-slate">
            {hasEmail
              ? "Visitors never see these addresses. Without one, enquiries go to the email address above."
              : "Sending emails is not set up yet. Until then, read new enquiries under Enquiries. You can already add the addresses."}
          </p>
        </div>
        <Controller
          control={control}
          name="inquiryEmails"
          render={({ field }) => (
            <EmailsField
              value={field.value}
              onChange={field.onChange}
              errors={field.value.map((_, index) => formState.errors.inquiryEmails?.[index]?.message)}
              max={3}
            />
          )}
        />
      </div>
    </Section>
  );
}

function Address() {
  const { control } = useSettings();
  const [street, city, areas] = useWatch({ control, name: ["street", "city", "areasServed"] });
  return (
    <Section
      title="Address and Service Areas"
      icon={MapPin}
      summary={[street, city, countOf(areas.length, "place", "no places")].filter(Boolean).join(", ")}
    >
      <Text name="street" label="Address" hint="End with the area, for example Sargasan." isLong isRequired />
      <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-3">
        <Text name="city" label="City" isRequired />
        <Text name="region" label="State" isRequired />
        <Text name="postalCode" label="PIN code" inputMode="numeric" isRequired />
      </div>
      <Text
        name="mapEmbedUrl"
        label="Google map"
        hint="Open your shop in Google Maps. Press Share, Embed a map, Copy HTML, and paste it here."
        isLong
      />
      <Controller
        control={control}
        name="areasServed"
        render={({ field, fieldState }) => (
          <LinesField
            id="areasServed"
            label="Places you serve"
            hint="One on each line, the largest area last."
            placeholder="Example: Ahmedabad"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error && "Write 1 to 12 places, one on each line."}
          />
        )}
      />
    </Section>
  );
}

function Hours() {
  const { control } = useSettings();
  const hours = useWatch({ control, name: "hours" });
  const summary = openingRows(hours)
    .map(({ label, display }) => `${label} ${display}`)
    .join(", ");
  return (
    <Section
      title="Business Hours"
      icon={Clock}
      summary={summary}
      hint="Turn a day off when the shop is closed."
    >
      <HoursField />
    </Section>
  );
}

function Social() {
  const { control } = useSettings();
  const [instagram, facebook] = useWatch({ control, name: ["instagramUrl", "facebookUrl"] });
  const shown = [instagram && "Instagram", facebook && "Facebook"].filter(Boolean).join(" and ");
  return (
    <Section
      title="Social Media"
      icon={Share2}
      summary={shown || "No links"}
      hint="Leave a box empty to take its button off the website."
    >
      <FieldRow>
        <Text name="instagramUrl" label="Instagram" placeholder="Example: instagram.com/shubhglobaltrade" />
        <Text name="facebookUrl" label="Facebook" placeholder="Example: facebook.com/yourpage" />
      </FieldRow>
    </Section>
  );
}

function Menus() {
  const { control } = useSettings();
  const hidden = useWatch({ control, name: "hiddenMenus" });
  return (
    <Section
      title="Admin Menu Preferences"
      icon={LayoutList}
      summary={
        hidden.length === 0 ? "All menus shown" : `${hidden.length} of ${OPTIONAL_MENUS.length} hidden`
      }
      hint="Turn off a menu you do not use. Nothing is deleted. Dashboard, Website Settings and your profile always stay."
    >
      <Controller
        control={control}
        name="hiddenMenus"
        render={({ field }) => <MenusField hidden={field.value} onChange={field.onChange} />}
      />
    </Section>
  );
}
