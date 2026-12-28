import { BadgeCheck, CalendarDays, HardHat, Landmark, Ruler, Store, Wrench } from "lucide-react";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { fill } from "@/lib/utils";

export const REASON_ICONS: Record<string, typeof Store> = {
  company: Store,
  experience: CalendarDays,
  sizing: Ruler,
  technicians: HardHat,
  quality: BadgeCheck,
  government: Landmark,
  support: Wrench,
};

/** The benefits, short, for product and service pages. Phones show the names only. */
export async function ReasonsSection({ className }: { className?: string }) {
  const { detailHeading, proof, points } = homeContent.why;
  const { companyName } = await getSettings();
  return (
    <section data-reveal="" aria-labelledby="why-heading" className={className}>
      <div className="page-width py-8 md:py-12 xl:py-16">
        <h2 id="why-heading" className="text-h2">
          {fill(detailHeading, { company: companyName })}
        </h2>
        <p className="mt-2 max-w-[62ch] text-lede">{proof}</p>
        <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-x-4 md:grid-cols-2 md:gap-x-8 lg:grid-cols-3">
          {points.map((point) => {
            const Icon = REASON_ICONS[point.icon] ?? BadgeCheck;
            return (
              <li key={point.title} className="flex gap-3 border-t border-line py-3 md:py-4">
                <Icon aria-hidden className="size-6 shrink-0 stroke-[1.6] text-blue" />
                <div className="min-w-0">
                  <h3 className="text-base leading-snug font-semibold text-navy md:text-lg">{point.title}</h3>
                  <p className="mt-1 text-ink max-md:hidden">{point.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
