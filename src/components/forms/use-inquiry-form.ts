"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, type DefaultValues, type FieldValues, type Resolver } from "react-hook-form";
import { useIsReady } from "@/components/shared/use-is-ready";
import type { InquiryStatus } from "@/schemas/inquiry";

/** Shared behaviour of the inquiry forms: validation, sending, status and focus. */
export function useInquiryForm<T extends FieldValues & { startedAt: number }>(
  rules: Resolver<T, unknown, T>,
  defaultValues: DefaultValues<T>,
  submit: (input: T) => Promise<InquiryStatus>,
) {
  const [status, setStatus] = useState<InquiryStatus | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  /** False until the page's code is running, so an early press cannot send the details in the page address. */
  const isReady = useIsReady();
  const form = useForm<T, unknown, T>({ resolver: rules, defaultValues });

  useEffect(() => {
    openedAt.current = Date.now();
    // The rules arrive while the visitor types, so that opening the page does not wait for them.
    void import("@/schemas/inquiry").catch(() => {});
  }, []);

  useEffect(() => {
    if (status) statusRef.current?.focus();
  }, [status]);

  async function send(values: T) {
    setStatus(null);
    try {
      setStatus(await submit({ ...values, startedAt: openedAt.current }));
    } catch {
      setStatus("failed");
    }
  }

  const onSubmit = (event: React.SyntheticEvent) => form.handleSubmit(send)(event);

  return { form, onSubmit, status, statusRef, isReady };
}
