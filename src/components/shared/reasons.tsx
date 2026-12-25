import { BadgeCheck, CalendarDays, HardHat, Landmark, Ruler, Store } from "lucide-react";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Store> = {
  company: Store,
  experience: CalendarDays,
  sizing: Ruler,
  technicians: HardHat,
  quality: BadgeCheck,
  government: Landmark,
};

/** The benefits as one calm list. Shared by the homepage and the About page. */
export function Reasons({ className }: { className?: string }) {
  return (
    <ul data-reveal="" className={cn("divide-y divide-line border-y border-line", className)}>
      {homeContent.why.points.map((point) => {
        const Icon = ICONS[point.icon] ?? BadgeCheck;
        return (
          <li key={point.title} className="flex gap-3.5 py-3 md:gap-5 md:py-4 lg:py-[1.125rem]">
            <Icon aria-hidden className="mt-0.5 size-7 shrink-0 stroke-[1.6] text-blue" />
            <div className="min-w-0">
              <h3 className="text-h3">{point.title}</h3>
              <p className="mt-0.5 text-ink max-md:leading-normal">{point.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
