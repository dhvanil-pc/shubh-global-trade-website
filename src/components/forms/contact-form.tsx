"use client";

import { FormFooter } from "@/components/forms/form-footer";
import { FormStatus } from "@/components/forms/form-status";
import { useInquiryForm } from "@/components/forms/use-inquiry-form";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formContent } from "@/content/form";
import { submitContact } from "@/lib/inquiry/actions";
import { contactSchema, type ContactInput } from "@/schemas/inquiry";

const EMPTY: ContactInput = { name: "", phone: "", email: "", message: "", website: "", startedAt: 0 };

export function ContactForm() {
  const { form, onSubmit, status, statusRef, isReady } = useInquiryForm(contactSchema, EMPTY, submitContact);
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  const { labels } = formContent;

  if (status === "sent") return <FormStatus status={status} ref={statusRef} />;

  return (
    <form method="post" noValidate onSubmit={onSubmit} className="relative space-y-5">
      <Field id="contact-name" label={labels.name} error={errors.name?.message}>
        {(control) => <Input {...control} autoComplete="name" {...register("name")} />}
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field id="contact-phone" label={labels.phone} error={errors.phone?.message}>
          {(control) => <Input {...control} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
        <Field id="contact-email" label={labels.email} error={errors.email?.message}>
          {(control) => <Input {...control} type="email" autoComplete="email" {...register("email")} />}
        </Field>
      </div>
      <Field id="contact-message" label={labels.message} error={errors.message?.message}>
        {(control) => <Textarea {...control} rows={5} {...register("message")} />}
      </Field>
      <FormStatus status={status} ref={statusRef} />
      <FormFooter
        label={formContent.submit.contact}
        isSending={isSubmitting}
        isReady={isReady}
        honeypot={register("website")}
      />
    </form>
  );
}
