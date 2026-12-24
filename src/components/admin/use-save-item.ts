"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SaveMessage } from "@/components/admin/save-bar";
import type { ActionResult } from "@/lib/admin/result";

/** Saving behaviour shared by the product and service forms. */
export function useSaveItem<T>(
  id: string | null,
  listPath: string,
  save: (id: string | null, values: T) => Promise<ActionResult<{ id: string }>>,
) {
  const router = useRouter();
  const [message, setMessage] = useState<SaveMessage | null>(null);

  async function onValid(values: T) {
    setMessage(null);
    try {
      const result = await save(id, values);
      if (!result.ok) return setMessage({ ok: false, text: result.message });
      if (id === null) return router.push(listPath);
      setMessage({ ok: true, text: "Saved. The website is up to date." });
    } catch {
      setMessage({ ok: false, text: "The change was not saved. Check your connection and try again." });
    }
  }

  const onInvalid = () => setMessage({ ok: false, text: "Not saved yet. Check the fields marked in red." });

  return { message, onValid, onInvalid };
}
