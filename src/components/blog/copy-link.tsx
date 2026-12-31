"use client";

import { Check, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { labels } from "@/content/labels";

/** Copies the address of a post. It says so for a moment, also to screen readers. */
export function CopyLink({ address, className }: { address: string; className: string }) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");
  const { copy, copied, copyFailed } = labels.share;

  useEffect(() => {
    if (state === "ready") return;
    const timer = setTimeout(() => setState("ready"), 4000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const Icon = state === "copied" ? Check : Link2;
  return (
    <button type="button" onClick={copyAddress} className={`needs-js ${className}`}>
      <Icon aria-hidden className="size-5 stroke-[1.75]" />
      <span aria-live="polite">{state === "copied" ? copied : state === "failed" ? copyFailed : copy}</span>
    </button>
  );
}
