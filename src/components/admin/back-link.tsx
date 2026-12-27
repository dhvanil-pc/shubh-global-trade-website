"use client";

import { ArrowLeft } from "lucide-react";
import { useSyncExternalStore } from "react";
import { AdminLink } from "@/components/admin/admin-link";
import { savedListState } from "@/components/admin/lists/use-list-state";

const subscribeToNothing = () => () => {};

/** The address of a list as the owner left it: same search, filters and page. */
export function useListHref(href: string) {
  const state = useSyncExternalStore(
    subscribeToNothing,
    () => savedListState(href),
    () => "",
  );
  return href + state;
}

/** Back to the list an item belongs to. */
export function BackLink({ label, href }: { label: string; href: string }) {
  return (
    <AdminLink
      href={useListHref(href)}
      className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-blue transition-colors duration-150 hover:text-navy lg:min-h-8"
    >
      <ArrowLeft aria-hidden className="size-4.5" />
      {label}
    </AdminLink>
  );
}
