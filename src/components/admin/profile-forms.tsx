"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { keepTyping } from "@/components/admin/keep-typing";
import { PasswordInput } from "@/components/admin/password-input";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { changePassword, saveDisplayName } from "@/lib/admin/auth-actions";
import type { ActionResult } from "@/lib/admin/result";
import { rulesFrom } from "@/lib/form-rules";
import type { PasswordValues, profileSchema } from "@/schemas/site";

const nameRules = rulesFrom(() => import("@/schemas/site").then((module) => module.profileSchema));
const passwordRules = rulesFrom(() => import("@/schemas/site").then((module) => module.passwordSchema));

type Message = { ok: boolean; text: string } | null;

const toMessage = (result: ActionResult | null, done: string): Message =>
  result?.ok
    ? { ok: true, text: done }
    : { ok: false, text: result?.message ?? "Not saved. Check your connection and try again." };

function Outcome({ message }: { message: Message }) {
  if (!message) return null;
  return (
    <Alert role={message.ok ? "status" : "alert"} variant={message.ok ? "success" : "destructive"}>
      {message.text}
    </Alert>
  );
}

export function NameForm({ name }: { name: string }) {
  const [message, setMessage] = useState<Message>(null);
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: nameRules,
    defaultValues: { displayName: name },
  });
  const { register, handleSubmit, formState } = form;
  const { errors, isSubmitting, isDirty } = formState;
  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        const startFrom = keepTyping(form);
        const result = await saveDisplayName(values).catch(() => null);
        if (result?.ok) startFrom(values);
        setMessage(toMessage(result, "Your name is saved."));
      })}
      className="max-w-md space-y-4"
    >
      <Field
        id="displayName"
        label="Your name"
        hint="Shown in the menu of this panel. Visitors never see it."
        error={errors.displayName?.message}
      >
        {(control) => <Input {...control} autoComplete="name" {...register("displayName")} />}
      </Field>
      {!isDirty && <Outcome message={message} />}
      <Button type="submit" variant="outline" isBusy={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save name"}
      </Button>
    </form>
  );
}

const PASSWORDS = [
  { name: "current", label: "Current password", hint: undefined, autoComplete: "current-password" },
  {
    name: "next",
    label: "New password",
    hint: "10 characters or more. Three or four words together are easy to remember.",
    autoComplete: "new-password",
  },
  { name: "repeat", label: "New password again", hint: undefined, autoComplete: "new-password" },
] as const;

export function PasswordForm() {
  const [message, setMessage] = useState<Message>(null);
  const { register, handleSubmit, reset, formState } = useForm<PasswordValues>({
    resolver: passwordRules,
    defaultValues: { current: "", next: "", repeat: "" },
  });
  const { errors, isSubmitting } = formState;
  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        setMessage(null);
        const result = await changePassword(values).catch(() => null);
        if (result?.ok) reset();
        setMessage(
          toMessage(
            result,
            "Your password is changed. Other devices have to sign in again with the new one.",
          ),
        );
      })}
      className="max-w-md space-y-5"
    >
      {PASSWORDS.map(({ name, label, hint, autoComplete }) => (
        <Field key={name} id={name} label={label} hint={hint} error={errors[name]?.message}>
          {(control) => <PasswordInput {...control} autoComplete={autoComplete} {...register(name)} />}
        </Field>
      ))}
      <Outcome message={message} />
      <Button type="submit" isBusy={isSubmitting}>
        {isSubmitting ? "Changing..." : "Change password"}
      </Button>
    </form>
  );
}
