"use client";

import { CalendarClock, CircleAlert, CircleCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import type { Choice } from "@/components/admin/choice-list";
import type { LinkGroup } from "@/components/admin/faq-form";
import { FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import {
  BasicSection,
  ContentSection,
  PhotoSection,
  QuestionsSection,
  RelatedSections,
  TakeawaysSection,
} from "@/components/admin/post-fields";
import { PostPreview } from "@/components/admin/post-preview";
import { PostSeoSection } from "@/components/admin/post-seo-section";
import { PublishField } from "@/components/admin/publish-field";
import { useSaveItem } from "@/components/admin/use-save-item";
import { ADMIN_ROUTES } from "@/config/admin";
import { formatWhen } from "@/lib/admin/dates";
import { postChecks } from "@/lib/blog/checks";
import { savePost } from "@/lib/admin/item-actions";
import { postState, STATE_WORDS } from "@/lib/blog/state";
import { rulesFrom } from "@/lib/form-rules";
import type { postSchema, PostValues } from "@/schemas/blog";
import type { BlogCategory, BlogPost, PostState } from "@/types/blog";

const rules = rulesFrom(() => import("@/schemas/blog").then((module) => module.postSchema));

const FIELD_NAMES = {
  name: "Title",
  shortDescription: "Summary",
  author: "Author",
  image: "Featured image",
  body: "Article text",
  takeaways: "Key takeaways",
  relatedProductIds: "Related products",
  relatedServiceIds: "Related services",
  relatedPostIds: "Related articles",
  faqs: "Article FAQs",
  seoTitle: "Title in Google",
  seoDescription: "Text in Google",
  shareImage: "Picture when shared",
  slug: "Page address",
  canonicalUrl: "Original address",
  publishAt: "Date",
};

const EMPTY: PostValues = {
  name: "",
  slug: "",
  shortDescription: "",
  body: "",
  image: null,
  categoryId: null,
  author: null,
  takeaways: [],
  faqs: [],
  relatedProductIds: [],
  relatedServiceIds: [],
  relatedPostIds: [],
  seoTitle: null,
  seoDescription: null,
  shareImage: null,
  canonicalUrl: null,
  isFeatured: false,
  isPublished: false,
  publishAt: null,
};

function savedText(post: PostValues): string {
  const state = postState(post);
  if (state === "draft") return "Saved as a draft. Only you can see it.";
  if (state === "scheduled") return `Saved. It goes live ${formatWhen(post.publishAt!)}.`;
  return "Saved. Visitors can read it now.";
}

/** What the form offers to choose from. */
export interface PostChoices {
  /** Pages of the website that the text can link to. */
  linkGroups: LinkGroup[];
  categories: BlogCategory[];
  products: Choice[];
  services: Choice[];
  /** The other posts. */
  posts: Choice[];
}

interface PostFormProps {
  post: BlogPost | null;
  /** What it is on the website now. */
  state: PostState;
  choices: PostChoices;
  companyName: string;
}

/** Everything about one post in ten sections. Only the first two that every post needs, and the last, start open. */
export function PostForm({ post, state, choices, companyName }: PostFormProps) {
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
      preview={<PostPreview isNew={isNew} categories={choices.categories} />}
    >
      <BasicSection isNew={isNew} categories={choices.categories} companyName={companyName} />
      <PhotoSection onBusyChange={setIsUploading} />
      <ContentSection linkGroups={choices.linkGroups} onBusyChange={setIsUploading} />
      <TakeawaysSection />
      <RelatedSections choices={choices} />
      <QuestionsSection />
      <PostSeoSection isNew={isNew} companyName={companyName} onBusyChange={setIsUploading} />
      <PublishingSection state={state} />
    </ItemForm>
  );
}

function PublishingSection({ state }: { state: PostState }) {
  const { register, control } = useFormContext<PostValues>();
  const [isPublished, publishAt] = useWatch({ control, name: ["isPublished", "publishAt"] });
  const [openedAt] = useState(() => Date.now());
  return (
    <FormSection
      title="Publishing Settings"
      icon={CalendarClock}
      summary={STATE_WORDS[postState({ isPublished, publishAt }, openedAt)]}
      isCollapsible
      startsOpen
    >
      <PublishField state={state} />
      <WritingChecks />
      <label className="flex cursor-pointer items-start gap-3 rounded-control border border-line p-3 transition-colors duration-150 hover:border-blue has-checked:border-blue has-checked:bg-blue-soft">
        <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-blue" {...register("isFeatured")} />
        <span>
          <span className="block font-semibold text-navy">Show large at the top of the blog</span>
          <span className="mt-0.5 block text-sm leading-snug text-slate">
            One article at a time: this one takes the place of the last. Without a choice, the newest article
            stands there.
          </span>
        </span>
      </label>
    </FormSection>
  );
}

/**
 * The writing checks of the owner's brief, read again while typing. They never stop a save: they say what a reader
 * would miss, and the owner decides. What is done is folded away, so the list stays short.
 */
function WritingChecks() {
  const { control } = useFormContext<PostValues>();
  const [body, takeaways, faqs, relatedProductIds, relatedServiceIds, image] = useWatch({
    control,
    name: ["body", "takeaways", "faqs", "relatedProductIds", "relatedServiceIds", "image"],
  });
  const checks = useMemo(
    () =>
      postChecks({
        body: body ?? "",
        takeaways: takeaways ?? [],
        faqs: faqs ?? [],
        relatedProductIds: relatedProductIds ?? [],
        relatedServiceIds: relatedServiceIds ?? [],
        image: image ?? null,
      }),
    [body, takeaways, faqs, relatedProductIds, relatedServiceIds, image],
  );
  const open = checks.filter(({ isMet }) => !isMet);
  const done = checks.filter(({ isMet }) => isMet);
  return (
    <div className="rounded-control border border-line p-3 sm:p-4" data-writing-checks>
      <p className="font-semibold text-navy">Writing checks</p>
      <p className="mt-0.5 text-sm leading-snug text-slate">
        {open.length === 0
          ? "The article does everything a good one does. Read it once more before it goes live."
          : `${done.length} of ${checks.length} done. These help readers and Google; they never stop a save.`}
      </p>
      {open.length > 0 && (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {open.map(({ id, text, advice }) => (
            <li key={id} className="flex gap-2.5 py-2.5">
              <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-orange" />
              <span className="min-w-0">
                <span className="block font-medium text-navy">{text}</span>
                <span className="mt-0.5 block text-sm leading-snug text-slate">{advice}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {done.length > 0 && (
        <details className="group mt-2">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-blue transition-colors duration-150 hover:text-navy">
            Done ({done.length})
          </summary>
          <ul className="space-y-1.5 pb-1">
            {done.map(({ id, text }) => (
              <li key={id} className="flex gap-2.5 text-sm leading-snug text-ink">
                <CircleCheck aria-hidden className="size-4.5 shrink-0 text-green" />
                {text}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
