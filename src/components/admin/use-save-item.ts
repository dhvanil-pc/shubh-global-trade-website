"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { FieldErrors, FieldValues, UseFormReturn } from "react-hook-form";
import { keepTyping } from "@/components/admin/keep-typing";
import type { SaveMessage } from "@/components/admin/save-bar";
import { withUploads } from "@/lib/admin/pending-uploads";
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
  faqs: "Questions about this Product",
  includes: "What we do",
  suitedFor: "Suitable for",
  slug: "Page address",
  image: "Photo",
  headline: "First line",
  title: "What you installed",
  groupName: "Group",
  detail: "Second line",
  logo: "Logo",
  logoOnDark: "Logo for blue backgrounds",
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
  areasServed: "Places you serve",
  facebookUrl: "Facebook",
  instagramUrl: "Instagram",
};

const OFFLINE = "Not saved. Check your connection and try again. What you typed is still here.";

/**
 * Goes to the first box with a mistake. Its section may just have been closed, so that opens first.
 * The boxes are marked a moment after the check, later on a slow phone, so it looks again for up to 3 seconds.
 */
function showFirstMistake(looksLeft = 60) {
  const field = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
  if (!field) {
    if (looksLeft > 0) setTimeout(() => showFirstMistake(looksLeft - 1), 50);
    return;
  }
  for (let part = field.closest("details"); part; part = part.parentElement?.closest("details") ?? null)
    part.open = true;
  putCursorIn(field, document.activeElement);
}

/**
 * A section that is just opening still hides its boxes, for longer on a slow computer, and a hidden box refuses the
 * cursor. So this tries again for up to 3 seconds, unless the person has gone to another box meanwhile.
 */
function putCursorIn(field: HTMLElement, before: Element | null, triesLeft = 60) {
  field.focus({ preventScroll: true });
  if (document.activeElement === field || triesLeft === 0) return field.scrollIntoView({ block: "center" });
  setTimeout(() => {
    const now = document.activeElement;
    if (now === before || now === document.body) putCursorIn(field, before, triesLeft - 1);
  }, 50);
}

/** The boxes that still need attention, by the names people see. */
function nameMistakes(errors: FieldErrors<FieldValues>, fieldNames: Record<string, string>): string {
  const names = Object.keys(fieldNames)
    .filter((key) => errors[key] && !(key === "slug" && errors.name))
    .map((key) => fieldNames[key]);
  return names.length > 0
    ? `Not saved yet. Please check: ${names.join(", ")}.`
    : "Not saved yet. Look for the boxes with a red edge.";
}

/** Saving a form: what happened, in words, and which fields still need attention. */
export function useSaving<T>(run: (values: T) => Promise<SaveMessage | null>, fieldNames = FIELD_NAMES) {
  const [message, setMessage] = useState<SaveMessage | null>(null);

  async function onValid(values: T) {
    setMessage(null);
    setMessage(
      await withUploads(
        values,
        () => run(values).catch((): SaveMessage => ({ ok: false, text: OFFLINE })),
        (result) => result === null || result.ok,
      ),
    );
  }

  function onInvalid() {
    setMessage({ ok: false, text: "", describe: (errors) => nameMistakes(errors, fieldNames) });
    setTimeout(showFirstMistake, 50);
  }

  return { message, onValid, onInvalid };
}

interface SaveItemOptions<Input extends FieldValues, T> {
  form: UseFormReturn<Input, unknown, T>;
  /** Null for a new item. */
  id: string | null;
  listPath: string;
  save: (id: string | null, values: T) => Promise<ActionResult<{ id: string }>>;
  /** The names of the boxes, where they are not the usual ones. */
  fieldNames?: Record<string, string>;
  /** What to say when it worked. */
  savedText?: (values: T) => string;
}

const usualText = ({ isPublished }: { isPublished: boolean }) =>
  isPublished ? "Saved. Visitors see the new version now." : "Saved. It is still hidden from visitors.";

/** Saving one item of a list. A new item opens the list, which says that it was added. */
export function useSaveItem<Input extends FieldValues, T extends Input & { isPublished: boolean }>({
  form,
  id,
  listPath,
  save,
  fieldNames,
  savedText = usualText,
}: SaveItemOptions<Input, T>) {
  const router = useRouter();
  /** Until the list is on screen. The button stays busy, so a second press cannot add the item again. */
  const [isLeaving, startLeaving] = useTransition();
  const saving = useSaving<T>(async (values) => {
    const startFrom = keepTyping(form);
    const result = await save(id, values);
    if (!result.ok) return { ok: false, text: result.message };
    if (id === null) {
      startLeaving(() => router.push(`${listPath}?added=${result.data.id}`));
      return null;
    }
    startFrom(values);
    return { ok: true, text: savedText(values) };
  }, fieldNames);
  return { ...saving, isLeaving };
}
