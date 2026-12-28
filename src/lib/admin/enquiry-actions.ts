"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { newEnquiriesOf } from "@/lib/admin/queries";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { idSchema, INVALID } from "@/lib/admin/save-item";
import { admitAdmin } from "@/lib/auth/require-admin";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/types/enquiry";

const GONE = "This enquiry no longer exists. Go back to the list.";
/** Clears admin pages that were loaded ahead. What visitors see does not change, so that copy is kept. */
const ENQUIRIES_TAG = "enquiries";

const changeSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  follow_up_at: z.iso.datetime({ offset: true }).nullable().optional(),
  follow_up_note: z.string().trim().max(500).optional(),
});
const noteSchema = z.string().trim().min(1).max(2000);

/** The number in the menu on its own, for a menu that has stood there for a while. Null: keep the last one. */
export async function readNewEnquiries(): Promise<number | null> {
  const admin = await admitAdmin();
  return admin.ok ? newEnquiriesOf(admin.client) : null;
}

async function change(id: string, values: z.input<typeof changeSchema>): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const parsed = changeSchema.safeParse(values);
  if (!parsed.success || !idSchema.safeParse(id).success) return failure(INVALID);
  const { data, error } = await client.from("enquiries").update(parsed.data).eq("id", id).select("id");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(ENQUIRIES_TAG);
  return { ok: true, data: undefined };
}

export const setEnquiryStatus = async (id: string, status: EnquiryStatus) => change(id, { status });

/** Someone with a follow-up is also marked "Follow-up". A time that has passed is allowed: Undo needs it. */
export const setFollowUp = async (id: string, at: string, note: string) =>
  change(id, { status: "follow_up", follow_up_at: at, follow_up_note: note });

/** The status stays as it is, because nobody but the owner knows what happened. */
export const removeFollowUp = async (id: string) => change(id, { follow_up_at: null, follow_up_note: "" });

/** Adds a note, or changes one when its id is given. */
export async function saveEnquiryNote(
  enquiryId: string,
  noteId: string | null,
  text: string,
): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const parsed = noteSchema.safeParse(text);
  if (!parsed.success || !idSchema.safeParse(noteId ?? enquiryId).success) return failure(INVALID);
  const notes = client.from("enquiry_notes");
  const { data, error } = noteId
    ? await notes.update({ text: parsed.data }).eq("id", noteId).select("id")
    : await notes.insert({ enquiry_id: enquiryId, text: parsed.data }).select("id");
  // The enquiry was deleted in another window.
  if (error?.code === "23503") return failure(GONE);
  if (error) return databaseFailure(error);
  if (noteId && data.length === 0) return failure("This note no longer exists. Refresh the page.");
  updateTag(ENQUIRIES_TAG);
  return { ok: true, data: undefined };
}

export async function deleteEnquiryNote(id: string): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  if (!idSchema.safeParse(id).success) return failure(INVALID);
  const { error } = await client.from("enquiry_notes").delete().eq("id", id);
  if (error) return databaseFailure(error);
  updateTag(ENQUIRIES_TAG);
  return { ok: true, data: undefined };
}

export async function deleteEnquiry(id: string): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  if (!idSchema.safeParse(id).success) return failure(INVALID);
  const { data, error } = await client.from("enquiries").delete().eq("id", id).select("id");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(ENQUIRIES_TAG);
  redirect(`${ADMIN_ROUTES.enquiries}?deleted=1`);
}
