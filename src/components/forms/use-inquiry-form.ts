"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, type DefaultValues, type FieldValues, type Resolver } from "react-hook-form";
import { useIsReady } from "@/components/shared/use-is-ready";
import type { InquiryStatus } from "@/schemas/inquiry";

/** After this long the form also shows how to call. It never sends twice by itself: that could store two. */
const SLOW_AFTER_MS = 10_000;

/** Shared behaviour of the inquiry forms: validation, sending, status and focus. */
export function useInquiryForm<T extends FieldValues & { typingMs: number }>(
  rules: Resolver<T, unknown, T>,
  defaultValues: DefaultValues<T>,
  submit: (input: T) => Promise<InquiryStatus>,
) {
  const [status, setStatus] = useState<InquiryStatus | null>(null);
  const [isSlow, setIsSlow] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  /** False until the page's code is running, so an early press cannot send the details in the page address. */
  const isReady = useIsReady();
  const form = useForm<T, unknown, T>({ resolver: rules, defaultValues });

  useEffect(() => {
    openedAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (status) statusRef.current?.focus();
  }, [status]);

  async function send(values: T) {
    setStatus(null);
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    try {
      setStatus(await submit({ ...values, typingMs: performance.now() - openedAt.current }));
    } catch {
      setStatus("failed");
    } finally {
      clearTimeout(timer);
      setIsSlow(false);
    }
  }

  const formEvents = {
    /** The rules arrive while the visitor types: opening the page does not wait for them, and sending neither. */
    onFocus: () => void import("@/schemas/inquiry").catch(() => {}),
    onSubmit: (event: React.SyntheticEvent) => form.handleSubmit(send)(event),
  };

  return { form, formEvents, status, statusRef, isReady, isSlow };
}
