import { ADMIN_ROUTES } from "@/config/admin";

/**
 * Photos are stored as soon as they are added, so a form that is left without saving would leave files behind
 * that nothing uses. This remembers what the form on screen added. The server checks once more that a file is in
 * use nowhere before it is deleted.
 */
const pending = new Set<string>();
let isSaving = false;

export const trackUpload = (src: string) => void pending.add(src);

function discard(sources: string[]) {
  if (sources.length === 0) return;
  // "keepalive" lets the request finish when the tab is closed.
  fetch(ADMIN_ROUTES.uploads, {
    method: "DELETE",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ src: sources.slice(0, 40) }),
  }).catch(() => {});
}

/** The form was closed without saving. While something is being saved it is not certain yet what is needed. */
export function discardUploads() {
  if (isSaving) return;
  discard([...pending]);
  pending.clear();
}

/** Saves, and afterwards takes back only the photos that were added and removed again. */
export async function withUploads<Result>(
  values: unknown,
  save: () => Promise<Result>,
  isDone: (result: Result) => boolean,
): Promise<Result> {
  isSaving = true;
  // A photo that is added while this is being saved belongs to the next time.
  const before = [...pending];
  try {
    const result = await save();
    if (isDone(result)) {
      const saved = JSON.stringify(values);
      discard(before.filter((src) => !saved.includes(src)));
      for (const src of before) pending.delete(src);
    }
    return result;
  } finally {
    isSaving = false;
  }
}
