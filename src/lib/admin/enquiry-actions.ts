"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ADMIN_ROUTES } from "@/config/admin";
import { databaseFailure, failure, type ActionResult } from "@/lib/admin/result";
import { idSchema, INVALID } from "@/lib/admin/save-item";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ENQUIRY_STATUSES } from "@/types/enquiry";

const GONE = "This enquiry no longer exists. Go back to the list.";
/** Clears admin pages that were loaded ahead. What visitors see does not change, so that copy is kept. */
const ENQUIRIES_TAG = "enquiries";

async function change(id: string, values: { status?: string; note?: string }): Promise<ActionResult> {
  const { client } = await requireAdmin();
  const parsed = z
    .object({
      id: idSchema,
      status: z.enum(ENQUIRY_STATUSES).optional(),
      note: z.string().trim().max(2000).optional(),
    })
    .safeParse({ id, ...values });
  if (!parsed.success) return failure(INVALID);
  const { id: safeId, ...row } = parsed.data;
  const { data, error } = await client.from("enquiries").update(row).eq("id", safeId).select("id");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(ENQUIRIES_TAG);
  return { ok: true, data: undefined };
}

export const setEnquiryStatus = async (id: string, status: string) => change(id, { status });
export const saveEnquiryNote = async (id: string, note: string) => change(id, { note });

export async function deleteEnquiry(id: string): Promise<ActionResult> {
  const { client } = await requireAdmin();
  if (!idSchema.safeParse(id).success) return failure(INVALID);
  const { data, error } = await client.from("enquiries").delete().eq("id", id).select("id");
  if (error) return databaseFailure(error);
  if (data.length === 0) return failure(GONE);
  updateTag(ENQUIRIES_TAG);
  redirect(`${ADMIN_ROUTES.enquiries}?deleted=1`);
}
