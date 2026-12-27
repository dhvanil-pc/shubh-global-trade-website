"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
  type DefaultValues,
  type FieldValues,
  type Resolver,
} from "react-hook-form";
import { GooglePreview, LetterCount } from "@/components/admin/google-preview";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { absoluteUrl } from "@/config/routes";
import type { ItemSeo } from "@/lib/admin/queries";
import type { ActionResult } from "@/lib/admin/result";
import { saveItemSeo, savePageSeo, saveWebsiteSeo } from "@/lib/admin/settings-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { ItemSeoValues, PageSeoValues, WebsiteSeoValues } from "@/schemas/site";
import type { PageSeo, SizedImage, WebsiteSeo } from "@/types/site";

const pageRules = rulesFrom(() => import("@/schemas/site").then((module) => module.pageSeoSchema));
const itemRules = rulesFrom(() => import("@/schemas/site").then((module) => module.itemSeoSchema));
const websiteRules = rulesFrom(() => import("@/schemas/site").then((module) => module.websiteSeoSchema));

type Close = (isSaved: boolean) => void;

interface SeoFormProps<Values extends FieldValues> {
  rules: unknown;
  defaultValues: Values;
  save: (values: Values) => Promise<ActionResult>;
  isUploading?: boolean;
  onClose: Close;
  children: React.ReactNode;
}

/** What the three forms have in common: checking, saving, Cancel, and the question before words are lost. */
function SeoForm<Values extends FieldValues>({
  rules,
  defaultValues,
  save,
  isUploading = false,
  onClose,
  children,
}: SeoFormProps<Values>) {
  const [problem, setProblem] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: rules as Resolver<Values>,
    defaultValues: defaultValues as DefaultValues<Values>,
  });
  const { isSubmitting, isDirty } = form.formState;

  async function submit(values: Values) {
    setProblem(null);
    const result = await save(values).catch(() => null);
    if (result?.ok) onClose(true);
    else setProblem(result?.message ?? "The change was not saved. Check your connection and try again.");
  }

  return (
    <FormProvider {...form}>
      <form method="post" noValidate onSubmit={form.handleSubmit(submit)} className="space-y-6">
        <UnsavedGuard isDirty={isDirty && !isSubmitting} />
        {children}
        {problem && <Alert variant="destructive">{problem}</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isBusy={isSubmitting} disabled={isUploading}>
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => onClose(false)}>
            Cancel
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}

interface GoogleWordsProps {
  address: string;
  titleHint: string;
  textHint: string;
  /** What Google gets while a box is empty. */
  whenEmpty?: { title: string; text: string };
}

function GoogleWords({ address, titleHint, textHint, whenEmpty }: GoogleWordsProps) {
  const { register, control, formState } = useFormContext<ItemSeoValues>();
  const { errors } = formState;
  const [title, description] = useWatch({ control, name: ["title", "description"] });
  return (
    <>
      <Field id="seo-title" label="Title in Google" hint={titleHint} error={errors.title?.message}>
        {(field) => (
          <>
            <Input {...field} {...register("title")} />
            <LetterCount length={title?.length ?? 0} max={70} />
          </>
        )}
      </Field>
      <Field id="seo-description" label="Text in Google" hint={textHint} error={errors.description?.message}>
        {(field) => (
          <>
            <Textarea {...field} rows={3} className="min-h-24" {...register("description")} />
            <LetterCount length={description?.length ?? 0} max={170} />
          </>
        )}
      </Field>
      <div className="border-y border-line py-4">
        <p className="mb-2 text-slate">How it can look in Google</p>
        <GooglePreview
          address={address}
          title={title || whenEmpty?.title || ""}
          text={description || whenEmpty?.text || ""}
        />
      </div>
    </>
  );
}

interface SharePictureProps {
  hint: string;
  onBusyChange: (isBusy: boolean) => void;
}

/** The picture beside a link that someone sends. It can be left out. */
function SharePicture({ hint, onBusyChange }: SharePictureProps) {
  const { register, control, setValue, formState } = useFormContext<{ shareImage: SizedImage | null }>();
  const image = useWatch({ control, name: "shareImage" });
  const errors = formState.errors.shareImage as { message?: string; alt?: { message?: string } } | undefined;
  const change = (value: SizedImage | null) => setValue("shareImage", value, { shouldDirty: true });
  return (
    <fieldset className="space-y-4">
      <legend className="font-semibold text-navy">Picture when shared (optional)</legend>
      <p className="max-w-[75ch] text-sm text-slate">{hint}</p>
      <Controller
        control={control}
        name="shareImage"
        render={({ field }) => (
          <SizedPhotoField
            value={field.value}
            kind="photo"
            error={errors?.message}
            onChange={change}
            onBusyChange={onBusyChange}
          />
        )}
      />
      {image && (
        <>
          <Field
            id="share-alt"
            label="What does this photo show?"
            hint="For people who cannot see it. Example: RO system with two blue tanks"
            error={errors?.alt?.message}
          >
            {(field) => <Input {...field} {...register("shareImage.alt")} />}
          </Field>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-error hover:text-error"
            onClick={() => change(null)}
          >
            <Trash2 aria-hidden />
            Use the usual picture
          </Button>
        </>
      )}
    </fieldset>
  );
}

export function PageSeoForm({ page, onClose }: { page: PageSeo; onClose: Close }) {
  const [isUploading, setIsUploading] = useState(false);
  return (
    <SeoForm<PageSeoValues>
      rules={pageRules}
      defaultValues={{
        title: page.title,
        description: page.description,
        shareImage: page.shareImage ?? null,
      }}
      save={(values) => savePageSeo(page.path, values)}
      isUploading={isUploading}
      onClose={onClose}
    >
      <GoogleWords
        address={absoluteUrl(page.path)}
        titleHint="What the page offers, and the place. Example: RO Plants in Gandhinagar and Ahmedabad"
        textHint="One or two sentences that make people want to open the page."
      />
      <SharePicture
        hint="Shown when someone sends this page on WhatsApp or Facebook. Without one, the usual picture is shown. A wide photo fits best, for example 1200 by 630."
        onBusyChange={setIsUploading}
      />
    </SeoForm>
  );
}

interface ItemSeoFormProps {
  table: "products" | "services";
  item: ItemSeo;
  address: string;
  companyName: string;
  onClose: Close;
}

export function ItemSeoForm({ table, item, address, companyName, onClose }: ItemSeoFormProps) {
  return (
    <SeoForm<ItemSeoValues>
      rules={itemRules}
      defaultValues={{ title: item.title ?? "", description: item.description ?? "" }}
      save={(values) => saveItemSeo(table, item.id, values)}
      onClose={onClose}
    >
      <GoogleWords
        address={address}
        titleHint="Leave empty to use the name."
        textHint="Leave empty to use the subtitle."
        whenEmpty={{ title: `${item.name} | ${companyName}`, text: item.subtitle }}
      />
      <p className="text-slate">
        When this page is shared, its main photo is shown. You change the photos and their words under{" "}
        {table === "products" ? "Products" : "Services"}.
      </p>
    </SeoForm>
  );
}

const CODES = [
  {
    name: "googleCode",
    label: "Google code (optional)",
    hint: 'In Google Search Console, add your website under "URL prefix" and choose "HTML tag". Copy the whole line and paste it here. Save, then press Verify in Google.',
  },
  {
    name: "bingCode",
    label: "Bing code (optional)",
    hint: 'In Bing Webmaster Tools, add your website and choose "HTML Meta Tag". Copy the whole line and paste it here. Save, then press Verify in Bing.',
  },
] as const;

function SearchCodes() {
  const { register, formState } = useFormContext<WebsiteSeoValues>();
  return (
    <>
      {CODES.map(({ name, label, hint }) => (
        <Field key={name} id={name} label={label} hint={hint} error={formState.errors[name]?.message}>
          {(field) => (
            <Input
              {...field}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              {...register(name)}
            />
          )}
        </Field>
      ))}
      <p className="border-t border-line pt-5">
        When Google asks for your sitemap, give it this address:{" "}
        <span className="font-semibold break-all text-navy">{absoluteUrl("/sitemap.xml")}</span>
      </p>
    </>
  );
}

export function WebsiteSeoForm({ website, onClose }: { website: WebsiteSeo; onClose: Close }) {
  const [isUploading, setIsUploading] = useState(false);
  return (
    <SeoForm<WebsiteSeoValues>
      rules={websiteRules}
      defaultValues={website}
      save={saveWebsiteSeo}
      isUploading={isUploading}
      onClose={onClose}
    >
      <SharePicture
        hint="Shown on WhatsApp and Facebook for every page without its own picture. Without one, the company picture is shown. A wide photo fits best, for example 1200 by 630."
        onBusyChange={setIsUploading}
      />
      <SearchCodes />
    </SeoForm>
  );
}
