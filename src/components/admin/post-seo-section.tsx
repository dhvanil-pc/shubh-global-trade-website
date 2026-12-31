"use client";

import { Globe } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FormSection } from "@/components/admin/form-section";
import { GooglePreview, LengthGuide } from "@/components/admin/google-preview";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { absoluteUrl, postPath } from "@/config/routes";
import { BEST_TEXT, BEST_TITLE } from "@/lib/admin/seo-entries";
import type { PostValues } from "@/schemas/blog";

interface PostSeoSectionProps {
  isNew: boolean;
  companyName: string;
  onBusyChange: (isBusy: boolean) => void;
}

/** What Google and a shared link show. Everything is filled in from the article itself, so all of it can stay empty. */
export function PostSeoSection({ isNew, companyName, onBusyChange }: PostSeoSectionProps) {
  const { register, control, setValue, formState } = useFormContext<PostValues>();
  const { errors } = formState;
  const [slug, name, summary, title, text, shareImage] = useWatch({
    control,
    name: ["slug", "name", "shortDescription", "seoTitle", "seoDescription", "shareImage"],
  });
  const address = absoluteUrl(postPath(slug || "..."));
  const imageErrors = errors.shareImage as { message?: string; alt?: { message?: string } } | undefined;
  return (
    <FormSection
      title="SEO Settings"
      icon={Globe}
      summary={slug ? `/${slug}` : "Made from the title"}
      hint="The same words can be changed under SEO Settings in the menu."
      isCollapsible
    >
      <Field
        id="seoTitle"
        label="Title in Google"
        hint="Leave empty to use the title of the article."
        aside={<LengthGuide length={title?.length ?? 0} best={BEST_TITLE} />}
        error={errors.seoTitle?.message}
      >
        {(field) => <Input {...field} {...register("seoTitle")} />}
      </Field>
      <Field
        id="seoDescription"
        label="Text in Google"
        hint="Leave empty to use the summary."
        aside={<LengthGuide length={text?.length ?? 0} best={BEST_TEXT} />}
        error={errors.seoDescription?.message}
      >
        {(field) => <Textarea {...field} rows={3} className="min-h-24" {...register("seoDescription")} />}
      </Field>
      <div className="rounded-control border border-line p-3.5">
        <p className="mb-2 text-sm font-medium">How it can look in Google</p>
        <GooglePreview
          isWide
          address={address}
          title={title || `${name || "Title"} | ${companyName}`}
          text={text || summary || "The summary shows here."}
        />
      </div>
      <Field
        id="slug"
        label="Page address"
        hint={
          isNew
            ? "The last part of the web address, filled in for you. Use small letters, numbers and dashes."
            : "If you change it, people and Google are sent on from the old address to the new one."
        }
        // Without a title there is no address yet. That is one problem to fix, not two.
        error={errors.name ? undefined : errors.slug?.message}
        isRequired
      >
        {(field) => (
          <>
            <Input {...field} autoCapitalize="none" spellCheck={false} {...register("slug")} />
            <p className="text-sm break-all text-slate">{address}</p>
          </>
        )}
      </Field>
      <div className="space-y-3">
        <p className="font-medium">Picture when shared</p>
        <Controller
          control={control}
          name="shareImage"
          render={({ field }) => (
            <SizedPhotoField
              value={field.value ?? null}
              kind="photo"
              name="share picture"
              hint="Only for WhatsApp and Facebook, best at 1200 by 630 pixels. Without one, the featured image is used."
              removeLabel="Use the featured image"
              error={imageErrors?.message}
              onChange={(value) => setValue("shareImage", value, { shouldDirty: true })}
              onBusyChange={onBusyChange}
            />
          )}
        />
        {shareImage && (
          <Field
            id="share-alt"
            label="What does the share picture show?"
            error={imageErrors?.alt?.message}
            isRequired
          >
            {(field) => (
              <Input
                {...field}
                placeholder="Example: A glass of clean water"
                {...register("shareImage.alt")}
              />
            )}
          </Field>
        )}
      </div>
      <Field
        id="canonicalUrl"
        label="Original address"
        hint="Only for an article that was first published on another website. Leave it empty for your own articles."
        error={errors.canonicalUrl?.message}
      >
        {(field) => <Input {...field} type="url" placeholder="https://" {...register("canonicalUrl")} />}
      </Field>
    </FormSection>
  );
}
