"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FieldErrors, FieldValues } from "react-hook-form";
import type { SaveMessage } from "@/components/admin/save-bar";
import type { ActionResult } from "@/lib/admin/result";

/** The names people see on the form, for the message that lists what still needs attention. */
const FIELD_NAMES: Record<string, string> = {
  name: "Name",
  shortDescription: "Short description",
  description: "Full description",
  images: "Photos",
  capacityLabel: "Capacity",
  capacityMinLph: "Smallest size",
  capacityMaxLph: "Largest size",
  specifications: "Technical details",
  features: "Main points",
  applications: "Where it is used",
  includes: "What we do",
  suitedFor: "Suitable for",
  seoTitle: "Title in Google",
  seoDescription: "Text in Google",
  slug: "Page address",
  image: "Photo",
  headline: "First line",
  title: "Title",
  groupName: "Group",
  detail: "Second line",
  logo: "Logo",
  question: "Question",
  answer: "Answer",
  linkLabel: "Words of the link",
  companyName: "Business name",
  phone: "Main phone number",
  phoneSecondary: "Second phone number",
  whatsappNumber: "WhatsApp number",
  whatsappMessage: "First WhatsApp message",
  email: "Email address",
  street: "Address",
  city: "City",
  region: "State",
  postalCode: "PIN code",
  mapEmbedUrl: "Google map",
  hours: "Opening hours",
  areasServed: "Places you work in",
  facebookUrl: "Facebook",
  instagramUrl: "Instagram",
};

/** Saving a form: what happened, in words, and which fields still need attention. */
export function useSaving<T>(run: (values: T) => Promise<SaveMessage | null>) {
  const [message, setMessage] = useState<SaveMessage | null>(null);

  async function onValid(values: T) {
    setMessage(null);
    setMessage(
      await run(values).catch(() => ({
        ok: false,
        text: "The change was not saved. Check your connection and try again.",
      })),
    );
  }

  function onInvalid(errors: FieldErrors<FieldValues>) {
    const names = Object.keys(FIELD_NAMES)
      .filter((key) => errors[key] && !(key === "slug" && errors.name))
      .map((key) => FIELD_NAMES[key]);
    setMessage({ ok: false, text: `Not saved yet. Please check: ${names.join(", ")}.` });
  }

  return { message, onValid, onInvalid };
}

interface SaveItemOptions<T> {
  /** Null for a new item. */
  id: string | null;
  listPath: string;
  save: (id: string | null, values: T) => Promise<ActionResult<{ id: string }>>;
  onSaved: (values: T) => void;
}

/** Saving one item of a list. A new item opens the list, which says that it was added. */
export function useSaveItem<T extends { isPublished: boolean }>({
  id,
  listPath,
  save,
  onSaved,
}: SaveItemOptions<T>) {
  const router = useRouter();
  return useSaving<T>(async (values) => {
    const result = await save(id, values);
    if (!result.ok) return { ok: false, text: result.message };
    if (id === null) {
      router.push(`${listPath}?added=${result.data.id}`);
      return null;
    }
    onSaved(values);
    return {
      ok: true,
      text: values.isPublished
        ? "Saved. Visitors see the new version now."
        : "Saved. It is still hidden from visitors.",
    };
  });
}

/** Asks before a link or closing the tab throws away what was typed. */
export function useUnsavedWarning(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return;
    const onLeave = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || link.getAttribute("target") === "_blank" || event.ctrlKey || event.metaKey) return;
      if (window.confirm("Leave without saving? Your changes will be lost.")) {
        window.removeEventListener("beforeunload", onLeave);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("beforeunload", onLeave);
    // Capture: this has to run before the link's own handler.
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      window.removeEventListener("click", onClick, true);
    };
  }, [isDirty]);
}
