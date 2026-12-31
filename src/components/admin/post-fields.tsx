"use client";

import {
  AlignLeft,
  FileText,
  ImageIcon,
  ListChecks,
  MessageCircleQuestion,
  Newspaper,
  Package,
  Wrench,
} from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { ChoiceList, type Choice } from "@/components/admin/choice-list";
import type { LinkGroup } from "@/components/admin/faq-form";
import { countOf, FieldRow, FormSection } from "@/components/admin/form-section";
import { LetterCount } from "@/components/admin/google-preview";
import { LinesField } from "@/components/admin/lines-field";
import type { PostChoices } from "@/components/admin/post-form";
import { QuestionsField } from "@/components/admin/questions-field";
import { SizedPhotoField } from "@/components/admin/sized-photo-field";
import { TextTools } from "@/components/admin/text-tools";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { contentsOf, countWords, readingMinutes, readPost } from "@/lib/blog/text";
import { slugify } from "@/lib/slugify";
import type { PostValues } from "@/schemas/blog";
import type { BlogCategory } from "@/types/blog";

interface BasicSectionProps {
  isNew: boolean;
  categories: BlogCategory[];
  companyName: string;
}

export function BasicSection({ isNew, categories, companyName }: BasicSectionProps) {
  const { register, setValue, getValues, formState, control } = useFormContext<PostValues>();
  const { errors, dirtyFields, isSubmitted } = formState;
  const summary = useWatch({ control, name: "shortDescription" }) ?? "";
  return (
    <FormSection title="Basic Information" icon={FileText} isCollapsible startsOpen>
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
        {(field) => <Textarea {...field} rows={2} className="min-h-20" {...register("shortDescription")} />}
      </Field>
      <FieldRow>
        <Field id="categoryId" label="Category" error={errors.categoryId?.message}>
          {(field) => (
            <NativeSelect {...field} {...register("categoryId", { setValueAs: (id) => id || null })}>
              <option value="">No category</option>
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field id="author" label="Author" error={errors.author?.message}>
          {(field) => <Input {...field} placeholder={companyName} {...register("author")} />}
        </Field>
      </FieldRow>
      <p className="text-sm text-slate">Without an author, the article is by {companyName}.</p>
    </FormSection>
  );
}

export function PhotoSection({ onBusyChange }: { onBusyChange: (isBusy: boolean) => void }) {
  const { register, control, setValue, formState } = useFormContext<PostValues>();
  const image = useWatch({ control, name: "image" });
  /** The photo itself, or the words that describe it. */
  const errors = formState.errors.image as { message?: string; alt?: { message?: string } } | undefined;
  return (
    <FormSection
      title="Featured Image"
      icon={ImageIcon}
      summary={image ? image.alt || "1 photo" : "No photo yet"}
      hint="It stands on the card and above the text, cut to a wide shape (16 to 9)."
      isCollapsible
    >
      <Controller
        control={control}
        name="image"
        render={({ field }) => (
          <SizedPhotoField
            value={field.value}
            kind="photo"
            hint="A wide photo fits best, 1200 pixels or more. JPEG, PNG or WebP, up to 5 MB."
            error={errors?.message}
            onChange={(value) =>
              setValue("image", value, { shouldDirty: true, shouldValidate: Boolean(errors) })
            }
            onBusyChange={onBusyChange}
          />
        )}
      />
      {image && (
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

interface ContentSectionProps {
  linkGroups: LinkGroup[];
  onBusyChange: (isBusy: boolean) => void;
}

export function ContentSection({ linkGroups, onBusyChange }: ContentSectionProps) {
  const { register, setValue, formState, control } = useFormContext<PostValues>();
  const body = useWatch({ control, name: "body" }) ?? "";
  const words = countWords(body);
  const contents = contentsOf(readPost(body));
  return (
    <FormSection
      title="Article Content"
      icon={AlignLeft}
      summary={words > 0 ? `${countOf(words, "word")}, ${readingMinutes(words)} min read` : "Empty"}
      hint="An empty line starts a new paragraph. Choose words first, then press a button to change them."
      isCollapsible
      startsOpen
    >
      <TextTools
        boxId="body"
        linkGroups={linkGroups}
        onChange={(text) => setValue("body", text, { shouldDirty: true })}
        onBusyChange={onBusyChange}
      />
      <Field
        id="body"
        label="Text of the article"
        aside={<p className="text-sm text-slate">{readingMinutes(words)} min read</p>}
        error={formState.errors.body?.message}
      >
        {(field) => <Textarea {...field} rows={20} {...register("body")} />}
      </Field>
      <p className="text-sm text-slate">
        {contents.length > 0
          ? `The list of contents is made from your ${contents.length} headings.`
          : "From three headings on, the article gets a list of contents by itself."}
      </p>
    </FormSection>
  );
}

export function TakeawaysSection() {
  const { control, formState } = useFormContext<PostValues>();
  const points = useWatch({ control, name: "takeaways" });
  const errors = formState.errors.takeaways as { message?: string } | { message?: string }[] | undefined;
  const error = Array.isArray(errors) ? errors.find(Boolean)?.message : errors?.message;
  return (
    <FormSection
      title="Key Takeaways"
      icon={ListChecks}
      summary={countOf(points.length, "point", "None")}
      hint="The most important points in a pale blue box above the text. Leave it empty to show no box."
      isCollapsible
    >
      <Controller
        control={control}
        name="takeaways"
        render={({ field }) => (
          <LinesField
            id="takeaways"
            label="Points"
            hint="3 to 5 short points, one on each line."
            placeholder="Example: Test your water before you choose a system."
            value={field.value}
            error={error}
            onChange={field.onChange}
          />
        )}
      />
    </FormSection>
  );
}

const RELATED = [
  {
    name: "relatedProductIds",
    title: "Related Products",
    noun: "products",
    icon: Package,
    max: 6,
    hint: "They stand as small cards below the article. The first one is used for the button Enquire now.",
  },
  {
    name: "relatedServiceIds",
    title: "Related Services",
    noun: "services",
    icon: Wrench,
    max: 6,
    hint: "They stand after the products, as the same small cards.",
  },
  {
    name: "relatedPostIds",
    title: "Related Articles",
    noun: "articles",
    icon: Newspaper,
    max: 3,
    hint: "Choose up to 3, or none: then articles of the same category are shown.",
  },
] as const;

export function RelatedSections({ choices }: { choices: PostChoices }) {
  const lists: Record<(typeof RELATED)[number]["noun"], Choice[]> = {
    products: choices.products,
    services: choices.services,
    articles: choices.posts,
  };
  return RELATED.map((part) => <RelatedSection key={part.name} {...part} choices={lists[part.noun]} />);
}

function RelatedSection({
  name,
  title,
  noun,
  icon,
  max,
  hint,
  choices,
}: (typeof RELATED)[number] & { choices: Choice[] }) {
  const { control, formState } = useFormContext<PostValues>();
  const chosen = useWatch({ control, name });
  const names = chosen.flatMap((id) => choices.find((choice) => choice.id === id)?.name ?? []);
  return (
    <FormSection
      title={title}
      icon={icon}
      summary={names.join(", ") || "None chosen"}
      hint={hint}
      isCollapsible
    >
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <ChoiceList
            noun={noun}
            choices={choices}
            value={field.value}
            max={max}
            error={formState.errors[name]?.message}
            onChange={field.onChange}
          />
        )}
      />
    </FormSection>
  );
}

export function QuestionsSection() {
  const { control } = useFormContext<PostValues>();
  const rows = useWatch({ control, name: "faqs" });
  return (
    <FormSection
      title="Article FAQs"
      icon={MessageCircleQuestion}
      summary={countOf(rows.length, "question", "No questions")}
      hint="Questions readers of this article ask. They stand below the text."
      isCollapsible
    >
      <QuestionsField example="How often should I test my water?" canMove />
    </FormSection>
  );
}
