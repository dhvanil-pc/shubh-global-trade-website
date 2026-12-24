"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useForm, type DefaultValues, type FieldValues, type Resolver } from "react-hook-form";
import type { z } from "zod";
import type { InquiryStatus } from "@/schemas/inquiry";

const subscribeToNothing = () => () => {};

/** Shared behaviour of the inquiry forms: validation, sending, status and focus. */
export function useInquiryForm<T extends FieldValues & { startedAt: number }>(
  schema: z.ZodType<T, T>,
  defaultValues: DefaultValues<T>,
  submit: (input: T) => Promise<InquiryStatus>,
) {
  const [status, setStatus] = useState<InquiryStatus | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  /** False until the page's code is running, so an early press cannot send the details in the page address. */
  const isReady = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const form = useForm<T>({ resolver: zodResolver(schema) as Resolver<T>, defaultValues });

  useEffect(() => {
    openedAt.current = Date.now();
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
