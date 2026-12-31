"use client";

import { AlignLeft, FileText, ImageIcon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import type { LinkGroup } from "@/components/admin/faq-form";
import { FormSection } from "@/components/admin/form-section";
import { LetterCount } from "@/components/admin/google-preview";
import { ItemForm } from "@/components/admin/item-form";
import { Empty, LivePreview } from "@/components/admin/live-preview";
import { PublishField } from "@/components/admin/publish-field";
import { AddressField } from "@/components/admin/shared-item-fields";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { TextTools } from "@/components/admin/text-tools";
import { useSaveItem } from "@/components/admin/use-save-item";
import { PostBody } from "@/components/blog/post-body";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_ROUTES } from "@/config/admin";
import { ROUTES } from "@/config/routes";
import { formatWhen } from "@/lib/admin/dates";
import { savePost } from "@/lib/admin/item-actions";
import { postState, STATE_WORDS } from "@/lib/blog/state";
import { readingMinutes } from "@/lib/blog/text";
import { rulesFrom } from "@/lib/form-rules";
import { slugify } from "@/lib/slugify";
import type { postSchema, PostValues } from "@/schemas/blog";
import type { BlogPost, PostState } from "@/types/blog";

const rules = rulesFrom(() => import("@/schemas/blog").then((module) => module.postSchema));

const FIELD_NAMES = {
  name: "Title",
  shortDescription: "Summary",
  image: "Photo",
  body: "Text",
  publishAt: "Date",
  slug: "Page address",
};

const EMPTY: PostValues = {
  name: "",
  slug: "",
  shortDescription: "",
  body: "",
  image: null,
  isPublished: false,
  publishAt: null,
};

function savedText(post: PostValues): string {
  const state = postState(post);
  if (state === "draft") return "Saved as a draft. Only you can see it.";
  if (state === "scheduled") return `Saved. It goes live ${formatWhen(post.publishAt!)}.`;
  return "Saved. Visitors can read it now.";
}

interface PostFormProps {
  post: BlogPost | null;
  /** What it is on the website now. */
  state: PostState;
  /** Pages of the website that the text can link to. */
  linkGroups: LinkGroup[];
  companyName: string;
}

export function PostForm({ post, state, linkGroups, companyName }: PostFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<z.input<typeof postSchema>, unknown, PostValues>({
    resolver: rules,
    shouldFocusError: false,
    defaultValues: post ?? EMPTY,
  });
  const saving = useSaveItem({
    form,
    id: post?.id ?? null,
    listPath: ADMIN_ROUTES.blog,
    save: savePost,
    fieldNames: FIELD_NAMES,
    savedText,
  });
  const isNew = !post;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={isNew ? "Add post" : "Save changes"}
      isNew={isNew}
      isBusy={isUploading}
      hasSwitch={false}
      listHref={ADMIN_ROUTES.blog}
      preview={<PostPreview isNew={isNew} />}
    >
      <PublishField state={state} />
      <TitleFields isNew={isNew} />
      <TextField linkGroups={linkGroups} />
      <PhotoField onBusyChange={setIsUploading} />
      <AddressField
        noun="post"
        isNew={isNew}
        pathPrefix={ROUTES.blog}
        companyName={companyName}
        seo={post && { id: post.id, title: post.seoTitle, description: post.seoDescription }}
      />
    </ItemForm>
  );
}

function TitleFields({ isNew }: { isNew: boolean }) {
  const { register, setValue, getValues, formState, control } = useFormContext<PostValues>();
  const { errors, dirtyFields, isSubmitted } = formState;
  const summary = useWatch({ control, name: "shortDescription" }) ?? "";
  return (
    <FormSection title="Title and Summary" icon={FileText}>
      <Field id="name" label="Title" error={errors.name?.message} isRequired>
        {(field) => (
          <Input
            {...field}
            placeholder="Example: What is TDS in water?"
            {...register("name", {
              onChange: () => {
                // The page address of a new post follows its title until someone edits the address.
                if (isNew && !dirtyFields.slug)
                  setValue("slug", slugify(getValues("name")), { shouldValidate: isSubmitted });
              },
            })}
          />
        )}
      </Field>
      <Field
        id="shortDescription"
        label="Summary"
        hint="One or two sentences. They stand on the card, under the title and in Google."
        aside={<LetterCount length={summary.length} max={300} />}
        error={errors.shortDescription?.message}
      >
        {(field) => <Textarea {...field} rows={3} className="min-h-20" {...register("shortDescription")} />}
      </Field>
    </FormSection>
  );
}

function TextField({ linkGroups }: { linkGroups: LinkGroup[] }) {
  const { register, setValue, formState, control } = useFormContext<PostValues>();
  const body = useWatch({ control, name: "body" }) ?? "";
  return (
    <FormSection
      title="Text"
      icon={AlignLeft}
      hint="An empty line starts a new paragraph. Choose words first, then press a button to change them."
    >
      <TextTools
        boxId="body"
        linkGroups={linkGroups}
        onChange={(text) => setValue("body", text, { shouldDirty: true })}
      />
      <Field
        id="body"
        label="Text of the post"
        aside={<p className="text-sm text-slate">{readingMinutes(body)} min read</p>}
        error={formState.errors.body?.message}
      >
        {(field) => <Textarea {...field} rows={20} {...register("body")} />}
      </Field>
    </FormSection>
  );
}

function PhotoField({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const { register, control, setValue, formState } = useFormContext<PostValues>();
  const hasImage = useWatch({ control, name: "image" }) !== null;
  /** The photo itself, or the words that describe it. */
  const errors = formState.errors.image as { message?: string; alt?: { message?: string } } | undefined;
  return (
    <FormSection title="Photo" icon={ImageIcon} hint="It stands on the card and above the text.">
      <Controller
        control={control}
        name="image"
        render={({ field }) => (
          <SizedPhotoField
            value={field.value}
            kind="photo"
            hint="A wide photo fits best, 1200 pixels or more. JPEG, PNG or WebP, up to 5 MB."
            error={errors?.message}
            onChange={(image) =>
              setValue("image", image, { shouldDirty: true, shouldValidate: Boolean(errors) })
            }
            onBusyChange={onBusyChange}
          />
        )}
      />
      {hasImage && (
        <Field
          id="image-alt"
          label="What does this photo show?"
          hint="For people who cannot see it, and for Google."
          error={errors?.alt?.message}
          isRequired
        >
          {(field) => (
            <Input {...field} placeholder="Example: Testing a glass of water" {...register("image.alt")} />
          )}
        </Field>
      )}
    </FormSection>
  );
}

/** The post as a visitor reads it on a phone. */
function PostPreview({ isNew }: { isNew: boolean }) {
  const { control } = useFormContext<PostValues>();
  const [name, shortDescription, body, image, isPublished, publishAt] = useWatch({
    control,
    name: ["name", "shortDescription", "body", "image", "isPublished", "publishAt"],
  });
  // The date of a scheduled post is only compared when something changes, which is enough for a word.
  const [openedAt] = useState(() => Date.now());
  const state = postState({ isPublished, publishAt }, openedAt);
  return (
    <LivePreview
      hint="The post as visitors read it on a phone."
      isNew={isNew}
      isPublished={state === "live"}
      stateWords={STATE_WORDS[state]}
    >
      {() => (
        <div inert className="mx-auto max-w-96 overflow-hidden rounded-card border border-line wrap-anywhere">
          <div className="bg-navy p-4 text-white">
            <p className="text-xl leading-tight font-[650] [font-stretch:95%]">{name || "Your title"}</p>
            <p className="mt-2 text-[0.9375rem] leading-normal text-sky">
              {shortDescription || "Your summary"}
            </p>
          </div>
          <div className="max-h-[32rem] overflow-hidden p-4 [--size-lede:1rem] [--size-title:1.25rem]">
            {image && (
              <CatalogPhoto
                image={{ ...image, fit: "cover" }}
                decorative
                stage
                sizes="384px"
                className="mb-4 aspect-[3/2] rounded-control"
              />
            )}
            {body.trim() ? <PostBody body={body} isPreview /> : <Empty>Your text shows here.</Empty>}
          </div>
        </div>
      )}
    </LivePreview>
  );
}
