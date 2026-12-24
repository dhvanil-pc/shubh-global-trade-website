"use client";

import { FormFooter } from "@/components/forms/form-footer";
import { FormStatus } from "@/components/forms/form-status";
import { useInquiryForm } from "@/components/forms/use-inquiry-form";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { formContent } from "@/content/form";
import { submitQuote } from "@/lib/inquiry/actions";
import { quoteSchema, type QuoteInput } from "@/schemas/inquiry";

export interface QuoteOptionGroup {
  label: string;
  options: string[];
}

interface QuoteFormProps {
  groups: QuoteOptionGroup[];
  selected: string;
  /** Filled in when the visitor came from the capacity chart. */
  capacity: string;
}

const EMPTY: QuoteInput = {
  item: "",
  capacity: "",
  location: "",
  name: "",
  phone: "",
  email: "",
  company: "",
  message: "",
  website: "",
  startedAt: 0,
};

export function QuoteForm({ groups, selected, capacity }: QuoteFormProps) {
  const { form, onSubmit, status, statusRef, isReady } = useInquiryForm(
    quoteSchema,
    { ...EMPTY, item: selected, capacity },
    submitQuote,
  );
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  const { labels, hints, placeholders } = formContent;

  if (status === "sent") return <FormStatus status={status} ref={statusRef} />;

  return (
    <form method="post" noValidate onSubmit={onSubmit} className="relative space-y-5 md:space-y-6">
      <Field id="quote-item" label={labels.item} error={errors.item?.message}>
        {(control) => (
          <NativeSelect {...control} {...register("item")}>
            <option value="">{placeholders.item}</option>
            {groups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </optgroup>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field
        id="quote-capacity"
        label={labels.capacity}
        hint={hints.capacity}
        error={errors.capacity?.message}
      >
        {(control) => <Input {...control} autoComplete="off" {...register("capacity")} />}
      </Field>
      <Field
        id="quote-location"
        label={labels.location}
        hint={hints.location}
        error={errors.location?.message}
      >
        {(control) => <Input {...control} autoComplete="address-level2" {...register("location")} />}
      </Field>
      <div className="grid gap-5 md:grid-cols-2 md:gap-5">
        <Field id="quote-name" label={labels.name} error={errors.name?.message}>
          {(control) => <Input {...control} autoComplete="name" {...register("name")} />}
        </Field>
        <Field id="quote-phone" label={labels.phone} error={errors.phone?.message}>
          {(control) => <Input {...control} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
        <Field id="quote-email" label={labels.email} error={errors.email?.message}>
          {(control) => <Input {...control} type="email" autoComplete="email" {...register("email")} />}
        </Field>
        <Field id="quote-company" label={labels.company} error={errors.company?.message}>
          {(control) => <Input {...control} autoComplete="organization" {...register("company")} />}
        </Field>
      </div>
      <Field id="quote-message" label={labels.details} error={errors.message?.message}>
        {(control) => <Textarea {...control} rows={4} {...register("message")} />}
      </Field>
      <FormStatus status={status} ref={statusRef} />
      <FormFooter
        label={formContent.submit.quote}
        isSending={isSubmitting}
        isReady={isReady}
        honeypot={register("website")}
      />
    </form>
  );
}
