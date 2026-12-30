"use client";

import { useEffect, useEffectEvent } from "react";
import { FormFooter } from "@/components/forms/form-footer";
import { FormStatus, type FormContact } from "@/components/forms/form-status";
import { useInquiryForm } from "@/components/forms/use-inquiry-form";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { formContent } from "@/content/form";
import { submitQuote } from "@/lib/inquiry/actions";
import { rulesFrom } from "@/lib/form-rules";
import type { QuoteInput } from "@/schemas/inquiry";

export interface QuoteOptionGroup {
  label: string;
  options: string[];
}

interface QuoteFormProps extends FormContact {
  groups: QuoteOptionGroup[];
  selected: string;
  /** Filled in when the visitor came from the capacity chart. */
  capacity: string;
  /** Names the model when the visitor came from one. */
  message: string;
}

const rules = rulesFrom(() => import("@/schemas/inquiry").then((module) => module.quoteSchema));
const EMPTY: QuoteInput = {
  item: "",
  capacity: "",
  location: "",
  name: "",
  phone: "",
  email: "",
  /* Not asked: it can go in the message. The field stays for enquiries that have one. */
  company: "",
  message: "",
  website: "",
  typingMs: 0,
};

export function QuoteForm({ groups, selected, capacity, message, phone, help }: QuoteFormProps) {
  const { form, formEvents, status, statusRef, isReady, isSlow } = useInquiryForm(
    rules,
    { ...EMPTY, item: selected, capacity, message },
    submitQuote,
  );
  const { register, formState, setValue } = form;
  const { errors, isSubmitting, dirtyFields } = formState;
  const hasOwnMessage = Boolean(dirtyFields.message);
  const hasOwnCapacity = Boolean(dirtyFields.capacity);
  const { labels, placeholders } = formContent;

  /* The window stays filled in when the visitor closes it and asks for another product: only what that link says
     changes, never a name, a phone number or a message somebody typed. */
  const choose = useEffectEvent(() => {
    if (selected) setValue("item", selected, { shouldValidate: formState.isSubmitted });
    if (capacity || !hasOwnCapacity) setValue("capacity", capacity);
    if (!hasOwnMessage) setValue("message", message);
  });
  useEffect(() => choose(), [selected, capacity, message]);

  if (status === "sent") return <FormStatus status={status} phone={phone} help={help} ref={statusRef} />;

  return (
    <form method="post" noValidate {...formEvents} className="relative space-y-5 md:space-y-6">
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
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Field id="quote-capacity" label={labels.capacity} error={errors.capacity?.message}>
          {(control) => (
            <Input
              {...control}
              autoComplete="off"
              placeholder={placeholders.capacity}
              {...register("capacity")}
            />
          )}
        </Field>
        <Field id="quote-location" label={labels.location} error={errors.location?.message}>
          {(control) => (
            <Input
              {...control}
              autoComplete="address-level2"
              placeholder={placeholders.location}
              {...register("location")}
            />
          )}
        </Field>
        <Field id="quote-name" label={labels.name} error={errors.name?.message}>
          {(control) => <Input {...control} autoComplete="name" {...register("name")} />}
        </Field>
        <Field id="quote-phone" label={labels.phone} error={errors.phone?.message}>
          {(control) => <Input {...control} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
      </div>
      <Field id="quote-email" label={labels.email} error={errors.email?.message}>
        {(control) => <Input {...control} type="email" autoComplete="email" {...register("email")} />}
      </Field>
      <Field id="quote-message" label={labels.details} error={errors.message?.message}>
        {(control) => <Textarea {...control} rows={3} {...register("message")} />}
      </Field>
      <FormStatus status={status} phone={phone} help={help} isSlow={isSlow} ref={statusRef} />
      <FormFooter
        label={formContent.submit.quote}
        phone={phone}
        isSending={isSubmitting}
        isReady={isReady}
        honeypot={register("website")}
      />
    </form>
  );
}
