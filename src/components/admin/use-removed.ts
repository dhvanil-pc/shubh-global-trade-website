"use client";

import { useState } from "react";
import { useFormContext } from "react-hook-form";

/**
 * What was taken out of a form last, so that a slip of the finger can be put right. Saving deletes the file, so
 * from then on it cannot come back.
 */
export function useRemoved<T>() {
  const { isDirty } = useFormContext().formState;
  const [removed, setRemoved] = useState<T | null>(null);
  const [wasDirty, setWasDirty] = useState(isDirty);
  if (isDirty !== wasDirty) {
    setWasDirty(isDirty);
    if (!isDirty) setRemoved(null);
  }
  return [removed, setRemoved] as const;
}
