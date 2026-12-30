import { GemSeller } from "@/components/shared/gem-seller";
import { ReasonItem } from "@/components/shared/reasons";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";

/**
 * The verified figures under a navy line, with a thin line between them, then our number on GeM. Shared by the homepage and the
 * About page. Every figure has a line at its left; the first in a row stands outside the frame, so the lines
 * are right for two or four in a row, and also when doubled text leaves room for one.
 */
export function CompanyFigures({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden border-t-2 border-navy pt-4 md:pt-5", className)}>
      <dl className="-ml-4 grid grid-cols-[repeat(auto-fit,minmax(min(8.5rem,100%),1fr))] gap-y-5 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-[repeat(4,auto)]">
        {homeContent.why.highlights.map(({ value, label }) => (
          <div key={label} className="-ml-px flex flex-col-reverse justify-end border-l border-navy/20 px-4">
            <dt className="mt-1.5 text-[0.9375rem] leading-snug text-ink">{label}</dt>
            <dd className="figures text-title leading-none text-navy">{value}</dd>
          </div>
        ))}
      </dl>
      <GemSeller className="mt-5 border-t border-navy/20 pt-4" />
    </div>
  );
}

/** Four short benefits, two by two from 640. Shared by the homepage and the About page. */
export function BenefitList({ className }: { className?: string }) {
  return (
    <ul data-reveal="" className={cn("grid gap-x-8 sm:grid-cols-2 max-md:sm:gap-x-6", className)}>
      {homeContent.why.benefits.map((benefit) => (
        <ReasonItem key={benefit.title} {...benefit} />
      ))}
    </ul>
  );
}
