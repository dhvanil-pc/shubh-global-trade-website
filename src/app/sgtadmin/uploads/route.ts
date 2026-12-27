import { z } from "zod";
import { removeUnusedImages } from "@/lib/admin/images";
import { LOGIN_ENDED } from "@/lib/admin/photo-rules";
import { failure } from "@/lib/admin/result";
import { isFromThisSite, isTooLarge, storePhoto } from "@/lib/admin/uploads";
import { requireAdmin } from "@/lib/auth/require-admin";

/**
 * Photos have an address of their own because only a plain request can tell how far an upload is.
 * Every answer is JSON: a form cannot follow the visit to the login page that requireAdmin() asks for.
 */
const refuse = (message: string, status: number) => Response.json(failure(message), { status });

/** Adds one photo. */
export async function POST(request: Request) {
  if (!isFromThisSite(request)) return refuse("This request did not come from the panel.", 403);
  const admin = await requireAdmin().catch(() => null);
  if (!admin) return refuse(LOGIN_ENDED, 401);
  if (isTooLarge(request)) return refuse("This photo is larger than 5 MB. Choose a smaller one.", 413);
  const form = await request.formData().catch(() => null);
  return Response.json(await storePhoto(admin.client, form?.get("file")));
}

const discardSchema = z.object({ src: z.array(z.string().max(500)).min(1).max(40) });

/** Takes back photos that were added to a form and never saved. One that is in use anywhere stays. */
export async function DELETE(request: Request) {
  if (!isFromThisSite(request)) return refuse("This request did not come from the panel.", 403);
  const admin = await requireAdmin().catch(() => null);
  if (!admin) return refuse(LOGIN_ENDED, 401);
  const { data } = discardSchema.safeParse(await request.json().catch(() => null));
  if (!data) return refuse("Nothing to remove.", 400);
  await removeUnusedImages(
    admin.client,
    admin.connection.url,
    data.src.map((src) => ({ src })),
  );
  return Response.json({ ok: true });
}
