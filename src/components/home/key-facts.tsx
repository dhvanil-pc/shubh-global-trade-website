import { BadgeCheck, CalendarDays, UsersRound, Wrench } from "lucide-react";
import { homeContent } from "@/content/home";

const ICONS: Record<string, typeof Wrench> = {
  clients: UsersRound,
  experience: CalendarDays,
  quality: BadgeCheck,
  support: Wrench,
};

/**
 * Four reasons to trust the company: the base of the hero, on the same navy, with a thin line between them.
 * Up to 78rem each column is as wide as its words, so the space before every line is the same.
 * Above that, points two to four give up some room to their line and the widths make up for it,
 * so the words start at even steps and the middle line stands at the page centre.
 * All steps are container queries in rem: when someone doubles their text size, the strip goes back
 * to two columns, then to one.
 */
export function KeyFacts() {
  return (
    <section
      aria-label="Key facts"
      className="on-navy border-sky/35 bg-navy text-white @container lg:border-t"
    >
      <ul className="page-width grid grid-cols-1 gap-y-5.5 py-6 md:py-7 lg:py-7.5 xl:py-8.5 @min-[17rem]:grid-cols-[1.08fr_1fr] @min-[22.5rem]:grid-cols-2 @min-[46.5rem]:grid-cols-[repeat(4,auto)] @min-[78rem]:grid-cols-[calc(25%-0.625rem)_calc(25%+0.625rem)_calc(25%+0.625rem)_calc(25%-0.625rem)]">
        {homeContent.facts.map(({ icon, value, label }) => {
          const Icon = ICONS[icon] ?? BadgeCheck;
          return (
            <li
              key={label}
              className="flex flex-col gap-2 border-sky/30 @min-[17rem]:even:border-l @min-[17rem]:even:pl-2.5 @min-[22.5rem]:even:pl-3.5 @min-[24.375rem]:even:pl-4 @min-[46.5rem]:gap-2.5 @min-[46.5rem]:not-first:border-l @min-[46.5rem]:not-first:pl-4 @min-[62.5rem]:flex-row @min-[62.5rem]:items-center @min-[62.5rem]:gap-3 @min-[62.5rem]:not-first:pl-5 @min-[78rem]:gap-3.5"
            >
              {/* The drawing sits a little inside its box, so it is moved out to the text edge. */}
              <Icon
                aria-hidden
                className="-ml-0.5 size-9 shrink-0 stroke-2 text-sky @min-[78rem]:size-11 @min-[78rem]:stroke-[1.75]"
              />
              <p className="leading-snug font-medium">
                <strong className="block text-[calc(var(--text-fact)*0.86)] leading-[calc(var(--text-fact)*1.15)] font-[650] tracking-[-0.01em] [font-stretch:95%] max-md:text-[min(6.6vw,1.5625rem)] max-md:leading-[min(8.6vw,2.0125rem)] max-md:[font-stretch:90%] @max-[17rem]:text-[1.375rem]">
                  {value}
                </strong>{" "}
                <span className="mt-0.5 block text-[0.875rem] [font-stretch:87%] @min-[22.5rem]:[font-stretch:100%] @min-[46.5rem]:mt-1 @min-[24.375rem]:text-[0.9375rem] @min-[78rem]:text-base @min-[78rem]:leading-[1.4609rem]">
                  {label}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
