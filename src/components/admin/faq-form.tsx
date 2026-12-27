"use client";

import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { FormSection } from "@/components/admin/form-section";
import { ItemForm } from "@/components/admin/item-form";
import { useSaveItem } from "@/components/admin/use-save-item";
import { WriteWithAi } from "@/components/admin/write-with-ai";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { saveFaq } from "@/lib/admin/item-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { faqSchema, FaqValues } from "@/schemas/site";
import type { Faq } from "@/types/site";

const rules = rulesFrom(() => import("@/schemas/site").then((module) => module.faqSchema));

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
  const form = useForm<z.input<typeof faqSchema>, unknown, FaqValues>({
    resolver: rules,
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

  return (
    <ItemForm form={form} saving={saving} label={faq ? "Save changes" : "Add question"}>
      <FormSection title="Question and answer">
        <Field
          id="question"
          label="Question"
          hint="Write it as a customer would ask it. Example: Which RO plant size do I need?"
          error={errors.question?.message}
        >
          {(field) => <Input {...field} {...register("question")} />}
        </Field>
        {hasAi && <WriteWithAi kind="question" />}
        <Field
          id="answer"
          label="Answer"
          hint="Start with the short answer, then an empty line, then the details. The short answer stands out on the website."
          error={errors.answer?.message}
        >
          {(field) => <Textarea {...field} rows={6} {...register("answer")} />}
        </Field>
      </FormSection>
      <FormSection
        title="Link under the answer (optional)"
        hint="Takes the visitor to a page with more details."
      >
        <Field id="linkHref" label="Page">
          {(field) => (
            <NativeSelect {...field} {...register("linkHref", { setValueAs: (value) => value || null })}>
              <option value="">No link</option>
              {faq?.linkHref && !isKnown && <option value={faq.linkHref}>{faq.linkHref} (hidden now)</option>}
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
          <Field
            id="linkLabel"
            label="Words of the link"
            hint="Example: See all products"
            error={errors.linkLabel?.message}
          >
            {(field) => <Input {...field} {...register("linkLabel")} />}
          </Field>
        )}
      </FormSection>
    </ItemForm>
  );
}
