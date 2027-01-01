import { BadgeCheck, CalendarDays, Landmark, UsersRound, Wrench } from "lucide-react";
import { homeContent } from "@/content/home";

const ICONS: Record<string, typeof Wrench> = {
  clients: UsersRound,
  experience: CalendarDays,
  government: Landmark,
  support: Wrench,
};

/**
 * Four reasons to trust the company: the base of the hero, on the same navy, with a thin line between them.
 * On phones it is one low block, two by two, with a small icon beside the words (the owner found it too large). Soft
 * lines make four clear fields, and the pale second lines let the eye go over the four values first. 18px from the
 * photo to the words, 14px above and below the words of each row, 10px between icon and words (8px below
 * 375, where the longest second line would break otherwise).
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
      <ul className="page-width grid grid-cols-1 py-1 md:gap-y-5.5 md:py-7 lg:py-7.5 xl:py-8.5 @min-[17rem]:grid-cols-[1.08fr_1fr] @min-[22.5rem]:grid-cols-2 @min-[46.5rem]:grid-cols-[repeat(4,auto)] @min-[78rem]:grid-cols-[calc(25%-0.625rem)_calc(25%+0.625rem)_calc(25%+0.625rem)_calc(25%-0.625rem)]">
        {homeContent.facts.map(({ icon, value, label }) => {
          const Icon = ICONS[icon] ?? BadgeCheck;
          return (
            <li
              key={label}
              className="flex items-center gap-2 border-sky/30 max-md:@min-[23.4375rem]:gap-2.5 max-md:border-sky/20 max-md:py-3.5 max-md:not-first:border-t md:flex-col md:items-start max-md:@min-[17rem]:nth-2:border-t-0 @min-[17rem]:even:border-l @min-[17rem]:even:pl-2.5 max-md:@min-[23.4375rem]:even:pl-4 max-md:@min-[27rem]:even:pl-5 @min-[46.5rem]:gap-2.5 @min-[46.5rem]:not-first:border-l @min-[46.5rem]:not-first:pl-4 @min-[62.5rem]:flex-row @min-[62.5rem]:items-center @min-[62.5rem]:gap-3 @min-[62.5rem]:not-first:pl-5 @min-[78rem]:gap-3.5"
            >
              {/* The drawing sits a little inside its box, so it is moved out to the text edge. */}
              <Icon
                aria-hidden
                className="size-5.5 shrink-0 stroke-[1.75] text-sky md:-ml-0.5 md:size-9 md:stroke-2 @min-[78rem]:size-11 @min-[78rem]:stroke-[1.75]"
              />
              <p className="leading-snug font-medium">
                <strong className="block text-[min(4.5vw,1rem)] leading-tight font-[650] tracking-[-0.01em] [font-stretch:90%] md:text-[calc(var(--text-fact)*0.86)] md:leading-[calc(var(--text-fact)*1.15)] md:[font-stretch:95%]">
                  {value}
                </strong>{" "}
                <span className="block text-[0.875rem] leading-tight [font-stretch:87%] max-md:mt-0.5 max-md:text-sky max-md:@min-[24.375rem]:[font-stretch:100%] md:mt-0.5 md:text-[0.9375rem] md:leading-snug md:[font-stretch:100%] @min-[46.5rem]:mt-1 @min-[78rem]:text-base @min-[78rem]:leading-[1.4609rem]">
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
