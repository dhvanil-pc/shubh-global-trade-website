"use client";

import { FormFooter } from "@/components/forms/form-footer";
import { FormStatus, type FormContact } from "@/components/forms/form-status";
import { useInquiryForm } from "@/components/forms/use-inquiry-form";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formContent } from "@/content/form";
import { submitContact } from "@/lib/inquiry/actions";
import { rulesFrom } from "@/lib/form-rules";
import type { ContactInput } from "@/schemas/inquiry";

const rules = rulesFrom(() => import("@/schemas/inquiry").then((module) => module.contactSchema));
const EMPTY: ContactInput = { name: "", phone: "", email: "", message: "", website: "", typingMs: 0 };

export function ContactForm({ phone, help }: FormContact) {
  const { form, formEvents, status, statusRef, isReady, isSlow } = useInquiryForm(
    rules,
    EMPTY,
    submitContact,
  );
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  const { labels } = formContent;

  if (status === "sent") return <FormStatus status={status} phone={phone} help={help} ref={statusRef} />;

  return (
    <form method="post" noValidate {...formEvents} className="relative space-y-5">
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Field id="contact-name" label={labels.name} error={errors.name?.message}>
          {(control) => <Input {...control} autoComplete="name" {...register("name")} />}
        </Field>
        <Field id="contact-phone" label={labels.phone} error={errors.phone?.message}>
          {(control) => <Input {...control} type="tel" autoComplete="tel" {...register("phone")} />}
        </Field>
      </div>
      <Field id="contact-email" label={labels.email} error={errors.email?.message}>
        {(control) => <Input {...control} type="email" autoComplete="email" {...register("email")} />}
      </Field>
      <Field id="contact-message" label={labels.message} error={errors.message?.message}>
        {(control) => <Textarea {...control} rows={3} {...register("message")} />}
      </Field>
      <FormStatus status={status} phone={phone} help={help} isSlow={isSlow} ref={statusRef} />
      <FormFooter
        label={formContent.submit.contact}
        phone={phone}
        isSending={isSubmitting}
        isReady={isReady}
        honeypot={register("website")}
      />
    </form>
  );
}
