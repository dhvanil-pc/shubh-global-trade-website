import { pageContent } from "@/content/pages";
import type { Specification } from "@/types/catalog";

const HELP = pageContent.product.specHelp;

/** Name on the left, figure on the right. The figure moves under its name only when it does not fit. */
export function SpecTable({ specifications }: { specifications: Specification[] }) {
  return (
    <>
      <dl className="rounded-card border border-line bg-white px-4 max-md:border-0 max-md:px-0 md:px-5">
        {specifications.map((row) => (
          <div
            key={row.label}
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-3.5 last:border-b-0 sm:flex-nowrap"
          >
            <dt className="font-semibold text-navy">
              {row.label}
              {HELP[row.label.toLowerCase()] && (
                <span className="block text-sm leading-snug font-normal text-slate">
                  {HELP[row.label.toLowerCase()]}
                </span>
              )}
            </dt>
            <dd className="figures text-lg font-semibold text-blue sm:max-w-[55%] sm:shrink-0 sm:text-right">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <SpecNote className="mt-3" />
    </>
  );
}

export function SpecNote({ className }: { className?: string }) {
  return (
    <p className={`max-w-[52ch] text-[0.9375rem] text-slate ${className ?? ""}`}>{pageContent.specNote}</p>
  );
}
