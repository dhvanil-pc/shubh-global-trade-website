"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "list:";
const RESET = "admin-list-reset";
/** Only for the first visit after adding or deleting. */
const ONCE = ["added", "deleted"];

/** What the owner last searched and chose in a list, as "?q=softener". Empty when nothing was chosen. */
export function savedListState(pathname: string): string {
  try {
    return sessionStorage.getItem(KEY + pathname) ?? "";
  } catch {
    return "";
  }
}

/** Keeps it for the link back from an item. */
export function rememberListState(pathname: string, query: string) {
  try {
    sessionStorage.setItem(KEY + pathname, query);
  } catch {
    // Storage can be turned off. Then the link back opens the whole list.
  }
}

/** Pressing the menu item of the list on screen shows the whole list again. */
export const resetList = () => window.dispatchEvent(new Event(RESET));

/**
 * The search, filters, order and page of a list. They stand in the address, so reloading and going back keep
 * them, and they are remembered for the link back from an item. Every value is text; a value equal to its
 * default is left out of the address.
 */
export function useListState<T extends Record<string, string>>(defaults: T) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [values, setValues] = useState<T>(
    () =>
      Object.fromEntries(
        Object.entries(defaults).map(([name, usual]) => [name, params.get(name) ?? usual]),
      ) as T,
  );
  const [first] = useState(defaults);

  useEffect(() => {
    const next = new URLSearchParams(window.location.search);
    for (const name of ONCE) next.delete(name);
    for (const [name, value] of Object.entries(values)) {
      if (value === first[name]) next.delete(name);
      else next.set(name, value);
    }
    const query = next.size ? `?${next}` : "";
    if (query !== window.location.search) window.history.replaceState(null, "", pathname + query);
    rememberListState(pathname, query);
  }, [values, pathname, first]);

  useEffect(() => {
    const reset = () => setValues(first);
    window.addEventListener(RESET, reset);
    return () => window.removeEventListener(RESET, reset);
  }, [first]);

  /** A new search or filter starts at the first page again. */
  const change = (part: Partial<T>) =>
    setValues((now) => ({ ...now, ...("page" in now && { page: first.page }), ...part }));

  return [values, change] as const;
}
