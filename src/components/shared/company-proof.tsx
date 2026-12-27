import { BadgeCheck } from "lucide-react";
import { REASON_ICONS } from "@/components/shared/reasons";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";

/** The verified figures under a navy line. Shared by the homepage and the About page. */
export function CompanyFigures({ className }: { className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-x-4 gap-y-4 border-t-2 border-navy pt-4 md:pt-5",
        className,
      )}
    >
      {homeContent.why.highlights.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="mt-1 text-[0.9375rem] leading-snug text-slate">{label}</dt>
          <dd className="figures text-title leading-none text-navy">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Four short benefits, two by two from 640. Shared by the homepage and the About page. */
export function BenefitList({ className }: { className?: string }) {
  return (
    <ul data-reveal="" className={cn("grid gap-x-8 sm:grid-cols-2 max-md:sm:gap-x-6", className)}>
      {homeContent.why.benefits.map((benefit) => {
        const Icon = REASON_ICONS[benefit.icon] ?? BadgeCheck;
        return (
          <li key={benefit.title} className="flex gap-3.5 border-t border-line py-3.5 md:py-5">
            <Icon aria-hidden className="mt-0.5 size-7 shrink-0 stroke-[1.6] text-blue" />
            <div className="min-w-0">
              <h3 className="text-lg leading-snug">{benefit.title}</h3>
              <p className="mt-1 leading-normal text-ink">{benefit.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
