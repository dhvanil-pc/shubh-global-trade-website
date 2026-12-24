import { pageContent } from "@/content/pages";
import type { Specification } from "@/types/catalog";

/** Label and value share a line when they fit, and stack when the text is very large. */
export function SpecTable({ specifications }: { specifications: Specification[] }) {
  return (
    <>
      <dl className="border-t-2 border-navy">
        {specifications.map((row) => (
          <div
            key={row.label}
            className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-3"
          >
            <dt className="text-slate">{row.label}</dt>
            <dd className="figures text-lg text-navy md:text-xl">{row.value}</dd>
          </div>
        ))}
      </dl>
      <SpecNote className="mt-4" />
    </>
  );
}

export function SpecNote({ className }: { className?: string }) {
  return (
    <p className={`max-w-[52ch] text-[0.9375rem] text-slate ${className ?? ""}`}>{pageContent.specNote}</p>
  );
}
