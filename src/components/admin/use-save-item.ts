"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FieldErrors, FieldValues } from "react-hook-form";
import type { SaveMessage } from "@/components/admin/save-bar";
import type { ActionResult } from "@/lib/admin/result";

/** The names people see on the form, for the message that lists what still needs attention. */
const FIELD_NAMES: Record<string, string> = {
  productId: "Product",
  name: "Name",
  capacity: "Capacity",
  price: "Price",
  shortDescription: "Subtitle",
  description: "Overview",
  images: "Photos",
  capacityLabel: "Capacity",
  capacityMinLph: "Smallest size",
  capacityMaxLph: "Largest size",
  specifications: "Technical Specifications",
  features: "Key Features",
  applications: "Where it is used",
  capacityOptions: "Sizes you offer",
  faqs: "Questions and answers",
  includes: "What we do",
  suitedFor: "Suitable for",
  slug: "Page address",
  image: "Photo",
  headline: "First line",
  title: "What you installed",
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
  inquiryEmails: "Enquiry emails",
  email: "Email address",
  street: "Address",
  city: "City",
  region: "State",
  postalCode: "PIN code",
  mapEmbedUrl: "Google map",
  hours: "Opening hours",
  areasServed: "Places",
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
    setMessage({
      ok: false,
      text:
        names.length > 0
          ? `Not saved yet. Please check: ${names.join(", ")}.`
          : "Not saved yet. Look for the boxes with a red edge.",
    });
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
