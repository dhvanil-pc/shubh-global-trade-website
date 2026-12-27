"use client";

import { ArrowRight, Link2, MessageCircleQuestion, Minus } from "lucide-react";
import { useForm, useFormContext, useWatch } from "react-hook-form";
import type { z } from "zod";
import { FieldRow, FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { Empty, LivePreview } from "@/components/admin/live-preview";
import { useSaveItem } from "@/components/admin/use-save-item";
import { WriteWithAi } from "@/components/admin/write-with-ai";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_ROUTES } from "@/config/admin";
import { saveFaq } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import { cn, paragraphs } from "@/lib/utils";
import type { faqSchema, FaqValues } from "@/schemas/site";
import type { Faq } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.faqSchema));

type FaqInput = z.input<typeof faqSchema>;

export interface LinkGroup {
  label: string;
  links: { href: string; name: string }[];
}

interface FaqFormProps {
  faq: Faq | null;
  /** Pages of the website that an answer can link to. */
  linkGroups: LinkGroup[];
  /** The place of a new question: after all the others. */
  nextOrder: number;
  hasAi: boolean;
}

export function FaqForm({ faq, linkGroups, nextOrder, hasAi }: FaqFormProps) {
  const form = useForm<FaqInput, unknown, FaqValues>({
    resolver: rules,
    shouldFocusError: false,
    defaultValues: faq ?? {
      question: "",
      answer: "",
      linkHref: null,
      linkLabel: null,
      sortOrder: nextOrder,
      isPublished: false,
    },
  });
  const saving = useSaveItem<FaqValues>({
    id: faq?.id ?? null,
    listPath: ADMIN_ROUTES.faqs,
    save: saveFaq,
    onSaved: (values) => form.reset(values),
  });
  const { register, control } = form;
  const { errors } = form.formState;
  const linkHref = useWatch({ control, name: "linkHref" });
  /** A link to something that is hidden now stays visible here, so it can be changed. */
  const isKnown = linkGroups.some((group) => group.links.some((link) => link.href === faq?.linkHref));
  const isNew = !faq;

  return (
    <ItemForm
      form={form}
      saving={saving}
      label={isNew ? "Add question" : "Save changes"}
      isNew={isNew}
      listHref={ADMIN_ROUTES.faqs}
      preview={<FaqPreview isNew={isNew} />}
    >
      <FormSection title="Question and Answer" icon={MessageCircleQuestion}>
        <Field id="question" label="Question" error={errors.question?.message} isRequired>
          {(field) => (
            <Input
              {...field}
              placeholder="Example: Which RO plant size do I need?"
              {...register("question")}
            />
          )}
        </Field>
        {hasAi && <WriteWithAi kind="question" />}
        <Field
          id="answer"
          label="Answer"
          hint="Start with the short answer, then an empty line, then the details."
          error={errors.answer?.message}
          isRequired
        >
          {(field) => <Textarea {...field} rows={8} {...register("answer")} />}
        </Field>
      </FormSection>
      <FormSection title="Link under the Answer" icon={Link2}>
        <FieldRow>
          <Field id="linkHref" label="Page">
            {(field) => (
              <NativeSelect {...field} {...register("linkHref", { setValueAs: (value) => value || null })}>
                <option value="">No link</option>
                {faq?.linkHref && !isKnown && (
                  <option value={faq.linkHref}>{faq.linkHref} (hidden now)</option>
                )}
                {linkGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.links.map((link) => (
                      <option key={link.href} value={link.href}>
                        {link.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </NativeSelect>
            )}
          </Field>
          {linkHref && (
            <Field id="linkLabel" label="Words of the link" error={errors.linkLabel?.message} isRequired>
              {(field) => (
                <Input {...field} placeholder="Example: See all products" {...register("linkLabel")} />
              )}
            </Field>
          )}
        </FieldRow>
      </FormSection>
    </ItemForm>
  );
}

/** The question as it looks when a visitor has opened it. */
function FaqPreview({ isNew }: { isNew: boolean }) {
  const { control } = useFormContext<FaqInput>();
  const [question, answer, linkHref, linkLabel, isPublished] = useWatch({
    control,
    name: ["question", "answer", "linkHref", "linkLabel", "isPublished"],
  });
  const parts = paragraphs(answer);
  return (
    <LivePreview hint="The question after a visitor opens it." isNew={isNew} isPublished={isPublished}>
      {() => (
        <div className="rounded-card bg-mist p-4 wrap-anywhere">
          <div className="flex items-start justify-between gap-3">
            <p className="text-h3 leading-snug text-blue">{question || <Empty>Your question</Empty>}</p>
            <Minus aria-hidden className="mt-0.5 size-6 shrink-0 stroke-[1.75] text-blue" />
          </div>
          <div className="mt-3 space-y-3 text-[1.0625rem] leading-relaxed text-ink">
            {parts.length === 0 && <Empty>Your answer shows here.</Empty>}
            {parts.map((text, place) => (
              <p key={place} className={cn(place === 0 && parts.length > 1 && "font-semibold text-navy")}>
                {text}
              </p>
            ))}
          </div>
          {linkHref && (
            <p className="mt-2 inline-flex items-center gap-2 text-[1.0625rem] font-medium text-blue underline underline-offset-4">
              {linkLabel || "Words of the link"}
              <ArrowRight aria-hidden className="size-5 shrink-0" />
            </p>
          )}
        </div>
      )}
    </LivePreview>
  );
}
