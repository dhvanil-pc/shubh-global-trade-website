"use client";

import { unstable_rethrow } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PasswordInput } from "@/components/admin/password-input";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signIn } from "@/lib/admin/auth-actions";
import { rulesFrom } from "@/lib/form-rules";
import type { LoginValues } from "@/schemas/catalog";

const rules = rulesFrom(() => import("@/schemas/catalog").then((module) => module.loginSchema));

export function LoginForm() {
  const [problem, setProblem] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<LoginValues>({
    resolver: rules,
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = formState;

  async function send(values: LoginValues) {
    setProblem(null);
    try {
      const result = await signIn(values);
      if (result) setProblem(result.message);
    } catch (error) {
      // After the right password Next.js opens the panel by throwing.
      unstable_rethrow(error);
      setProblem("You are not signed in. Check your internet connection and try again.");
    }
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit(send)} className="space-y-5">
      <Field id="login-email" label="Email address" error={errors.email?.message}>
        {(control) => <Input {...control} type="email" autoComplete="username" {...register("email")} />}
      </Field>
      <Field id="login-password" label="Password" error={errors.password?.message}>
        {(control) => (
          <PasswordInput {...control} autoComplete="current-password" {...register("password")} />
        )}
      </Field>
      {problem && <Alert variant="destructive">{problem}</Alert>}
      <Button type="submit" isBusy={isSubmitting} className="w-full">
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
