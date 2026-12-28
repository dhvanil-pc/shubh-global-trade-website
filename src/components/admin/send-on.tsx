"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PanelLoading } from "@/components/admin/panel-loading";

/**
 * Leads to the lasting address of an item that was opened by its short one. Not redirect(), for the same reason
 * as in item-gone.tsx.
 */
export function SendOn({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => router.replace(href), [router, href]);
  return <PanelLoading />;
}
