import { Landmark } from "lucide-react";
import { GEM_SELLER_ID } from "@/config/company";
import { pageContent } from "@/content/pages";
import { cn } from "@/lib/utils";

/**
 * "GeM registered seller" with our number, so a government office can check it. Words only: GeM allows its logo
 * only with written approval. White on navy grounds, navy on light ones.
 */
export function GemSeller({ className }: { className?: string }) {
  const { label, idLabel } = pageContent.gem;
  return (
    <p className={cn("flex items-center gap-3.5 leading-snug", className)}>
      <Landmark aria-hidden className="size-7 shrink-0 stroke-[1.6] text-blue in-[.on-navy]:text-sky" />
      <span className="min-w-0">
        <strong className="block font-semibold text-navy in-[.on-navy]:text-white">{label}</strong>
        <span className="block text-[0.9375rem] text-ink in-[.on-navy]:text-sky">
          {idLabel}: <span className="figures whitespace-nowrap">{GEM_SELLER_ID}</span>
        </span>
      </span>
    </p>
  );
}
