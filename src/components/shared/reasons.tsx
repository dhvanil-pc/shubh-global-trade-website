import { BadgeCheck, CalendarDays, HardHat, Landmark, Ruler, Store, Wrench } from "lucide-react";
import { GEM_SELLER_ID } from "@/config/company";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { cn, fill } from "@/lib/utils";

const REASON_ICONS: Record<string, typeof Store> = {
  company: Store,
  experience: CalendarDays,
  sizing: Ruler,
  technicians: HardHat,
  quality: BadgeCheck,
  government: Landmark,
  support: Wrench,
};

interface ReasonItemProps {
  icon: string;
  title: string;
  text: string;
  /** On phones only the name is shown. */
  isNameOnly?: boolean;
}

/** One benefit under a thin line. The same on the homepage, the About page and every product and service page. */
export function ReasonItem({ icon, title, text, isNameOnly }: ReasonItemProps) {
  const Icon = REASON_ICONS[icon] ?? BadgeCheck;
  return (
    <li className="flex gap-3 border-t border-line py-3 md:py-4">
      <Icon aria-hidden className={cn("size-6 shrink-0 stroke-[1.6] text-blue", !isNameOnly && "mt-0.5")} />
      <div className="min-w-0">
        <h3
          className={cn(
            "font-semibold text-navy",
            isNameOnly ? "text-base leading-snug md:text-lg" : "text-lg leading-7",
          )}
        >
          {title}
        </h3>
        <p className={cn("mt-1 leading-normal text-ink", isNameOnly && "max-md:hidden")}>{text}</p>
      </div>
    </li>
  );
}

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
          {points.map((point) => (
            <ReasonItem
              key={point.title}
              {...point}
              text={fill(point.text, { gemId: GEM_SELLER_ID })}
              isNameOnly
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
