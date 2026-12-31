"use client";

import { ImageIcon, KeyRound, Search } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { AdminLink } from "@/components/admin/admin-link";
import { FormSection } from "@/components/admin/form-section";
import { LengthGuide } from "@/components/admin/google-preview";
import { ItemForm } from "@/components/admin/item-form";
import { keepTyping } from "@/components/admin/keep-typing";
import { COMPANY_PICTURE, SeoPreview } from "@/components/admin/seo-preview";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { useSaving } from "@/components/admin/use-save-item";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_ROUTES } from "@/config/admin";
import { absoluteUrl } from "@/config/routes";
import type { ActionResult } from "@/lib/admin/result";
import { BEST_TEXT, BEST_TITLE, type SeoEntry } from "@/lib/admin/seo-entries";
import { saveItemSeo, savePageSeo, saveWebsiteSeo } from "@/lib/admin/settings-actions";
import { rulesFrom } from "@/lib/form-rules";
import type {
  ItemSeoValues,
  pageSeoSchema,
  PageSeoValues,
  websiteSeoSchema,
  WebsiteSeoValues,
} from "@/schemas/site";
import type { PageSeo, SizedImage, WebsiteSeo } from "@/types/site";

const pageRules = rulesFrom(() => import("@/schemas/site").then((module) => module.pageSeoSchema));
const itemRules = rulesFrom(() => import("@/schemas/site").then((module) => module.itemSeoSchema));
const websiteRules = rulesFrom(() => import("@/schemas/site").then((module) => module.websiteSeoSchema));

/** The names of the boxes, for the message that says what still needs attention. */
const BOXES = {
  title: "Title in Google",
  description: "Text in Google",
  shareImage: "Picture when shared",
  googleCode: "Google code",
  bingCode: "Bing code",
};

type Close = (isSaved: boolean) => void;

/** Saves, and closes the form when that worked. A problem stays on the form. */
const useSaveAndClose = <Values,>(save: (values: Values) => Promise<ActionResult>, onClose: Close) =>
  useSaving<Values>(async (values) => {
    const result = await save(values);
    if (!result.ok) return { ok: false, text: result.message };
    onClose(true);
    return null;
  }, BOXES);

interface GoogleWordsProps {
  titleHint: string;
  textHint: string;
  isRequired?: boolean;
}

function GoogleWords({ titleHint, textHint, isRequired }: GoogleWordsProps) {
  const { register, control, formState } = useFormContext<ItemSeoValues>();
  const { errors } = formState;
  const [title, description] = useWatch({ control, name: ["title", "description"] });
  return (
    <FormSection title="Words in Google" icon={Search}>
      <Field
        id="seo-title"
        label={BOXES.title}
        hint={titleHint}
        aside={<LengthGuide length={title?.length ?? 0} best={BEST_TITLE} />}
        error={errors.title?.message}
        isRequired={isRequired}
      >
        {(field) => <Input {...field} {...register("title")} />}
      </Field>
      <Field
        id="seo-description"
        label={BOXES.description}
        hint={textHint}
        aside={<LengthGuide length={description?.length ?? 0} best={BEST_TEXT} />}
        error={errors.description?.message}
        isRequired={isRequired}
      >
        {(field) => <Textarea {...field} rows={3} className="min-h-24" {...register("description")} />}
      </Field>
    </FormSection>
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
  return (
    <FormSection title={BOXES.shareImage} icon={ImageIcon} hint={hint}>
      <Controller
        control={control}
        name="shareImage"
        render={({ field }) => (
          <SizedPhotoField
            value={field.value}
            kind="photo"
            hint="A wide photo fits best, for example 1200 by 630 pixels. Up to 5 MB."
            removeLabel="Use the usual picture"
            error={errors?.message}
            onChange={(value) => setValue("shareImage", value, { shouldDirty: true })}
            onBusyChange={onBusyChange}
          />
        )}
      />
      {image && (
        <Field
          id="share-alt"
          label="What does this photo show?"
          hint="For people who cannot see it."
          error={errors?.alt?.message}
          isRequired
        >
          {(field) => (
            <Input
              {...field}
              placeholder="Example: RO system with two blue tanks"
              {...register("shareImage.alt")}
            />
          )}
        </Field>
      )}
    </FormSection>
  );
}

interface EntryFormProps {
  entry: SeoEntry;
  /** The picture of the whole website, for a page or an item without one. */
  usualPicture: SizedImage | null;
  onClose: Close;
}

/** The two texts as they are typed, with what Google gets while a box is empty. */
function EntryPreview({ entry, image }: { entry: SeoEntry; image: Pick<SizedImage, "src"> }) {
  const { control } = useFormContext<ItemSeoValues>();
  const [title, description] = useWatch({ control, name: ["title", "description"] });
  return (
    <SeoPreview
      address={entry.address}
      title={title || entry.autoTitle || "No title yet"}
      text={description || entry.autoText || "No text yet"}
      image={image}
      isPublished={entry.isPublished}
    />
  );
}

export function PageSeoForm({ page, entry, usualPicture, onClose }: EntryFormProps & { page: PageSeo }) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof pageSeoSchema>, unknown, PageSeoValues>({
    resolver: pageRules,
    shouldFocusError: false,
    defaultValues: {
      title: page.title,
      description: page.description,
      shareImage: page.shareImage ?? null,
    },
  });
  const saving = useSaveAndClose<PageSeoValues>((values) => savePageSeo(page.path, values), onClose);
  const picture = useWatch({ control: form.control, name: "shareImage" });
  return (
    <ItemForm
      form={form}
      saving={saving}
      label="Save changes"
      hasSwitch={false}
      isBusy={isUploading}
      onCancel={() => onClose(false)}
      preview={<EntryPreview entry={entry} image={picture ?? usualPicture ?? COMPANY_PICTURE} />}
    >
      <GoogleWords
        titleHint="What the page offers, and the place. Example: RO Plants in Gandhinagar and Ahmedabad"
        textHint="One or two sentences that make people want to open the page."
        isRequired
      />
      <SharePicture
        hint="Shown when someone sends this page on WhatsApp or Facebook. Without one, the usual picture is shown."
        onBusyChange={setIsUploading}
      />
    </ItemForm>
  );
}

/** Where each kind of item is stored and changed, and what it is called. */
const ITEMS = {
  products: { table: "products", path: ADMIN_ROUTES.products, noun: "product", summary: "subtitle" },
  services: { table: "services", path: ADMIN_ROUTES.services, noun: "service", summary: "subtitle" },
  posts: { table: "blog_posts", path: ADMIN_ROUTES.blog, noun: "blog post", summary: "summary" },
} as const;

export function ItemSeoForm({ entry, usualPicture, onClose }: EntryFormProps) {
  const { table, path, noun, summary } = ITEMS[entry.part === "pages" ? "products" : entry.part];
  const form = useForm<ItemSeoValues>({
    resolver: itemRules,
    shouldFocusError: false,
    defaultValues: { title: entry.ownTitle, description: entry.ownText },
  });
  const saving = useSaveAndClose<ItemSeoValues>((values) => saveItemSeo(table, entry.key, values), onClose);
  return (
    <ItemForm
      form={form}
      saving={saving}
      label="Save changes"
      hasSwitch={false}
      onCancel={() => onClose(false)}
      preview={<EntryPreview entry={entry} image={entry.image ?? usualPicture ?? COMPANY_PICTURE} />}
    >
      <GoogleWords titleHint="Leave empty to use the name." textHint={`Leave empty to use the ${summary}.`} />
      <p className="px-1 text-slate">
        A shared link shows the main photo.{" "}
        <AdminLink href={`${path}/${entry.key}`} className="text-link font-semibold">
          Change the photos of this {noun}
        </AdminLink>
      </p>
    </ItemForm>
  );
}

const CODES = [
  {
    name: "googleCode",
    hint: 'In Google Search Console, add your website under "URL prefix" and choose "HTML tag". Copy the whole line and paste it here. Save, then press Verify in Google.',
  },
  {
    name: "bingCode",
    hint: 'In Bing Webmaster Tools, add your website and choose "HTML Meta Tag". Copy the whole line and paste it here. Save, then press Verify in Bing.',
  },
] as const;

function SearchCodes() {
  const { register, formState } = useFormContext<WebsiteSeoValues>();
  return (
    <FormSection
      title="Google and Bing"
      icon={KeyRound}
      hint="These codes prove that the website is yours. You need them once."
    >
      {CODES.map(({ name, hint }) => (
        <Field key={name} id={name} label={BOXES[name]} hint={hint} error={formState.errors[name]?.message}>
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
      <p className="text-slate">
        When Google asks for your sitemap, give it this address:{" "}
        <span className="font-semibold break-all text-navy">{absoluteUrl("/sitemap.xml")}</span>
      </p>
    </FormSection>
  );
}

interface WebsiteSeoFormProps {
  website: WebsiteSeo;
  /** The first page of the website, as an example of a shared link. */
  home: { address: string; title: string; text: string };
}

/** Settings of the whole website. This form is always open, so it stays on the page after saving. */
export function WebsiteSeoForm({ website, home }: WebsiteSeoFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof websiteSeoSchema>, unknown, WebsiteSeoValues>({
    resolver: websiteRules,
    shouldFocusError: false,
    defaultValues: website,
  });
  const saving = useSaving<WebsiteSeoValues>(async (values) => {
    const startFrom = keepTyping(form);
    const result = await saveWebsiteSeo(values);
    if (!result.ok) return { ok: false, text: result.message };
    startFrom(values);
    return { ok: true, text: "Saved. New links use it now." };
  }, BOXES);
  const picture = useWatch({ control: form.control, name: "shareImage" });
  return (
    <ItemForm
      form={form}
      saving={saving}
      label="Save changes"
      hasSwitch={false}
      isBusy={isUploading}
      preview={<SeoPreview {...home} image={picture ?? COMPANY_PICTURE} isPublished />}
    >
      <SharePicture
        hint="Shown on WhatsApp and Facebook for every page without its own picture. Without one, the company picture is shown."
        onBusyChange={setIsUploading}
      />
      <SearchCodes />
    </ItemForm>
  );
}
