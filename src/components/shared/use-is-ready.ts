"use client";

import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

/** False until the page's code has loaded in the browser. Until then a form cannot be used safely. */
export function useIsReady() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}
