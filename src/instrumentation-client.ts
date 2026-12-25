import { PAGE_CHANGE } from "@/lib/page-change";

/** Next.js calls this for every page change: links, "back" and changes made by the code. */
export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent(PAGE_CHANGE, { detail: url }));
}
