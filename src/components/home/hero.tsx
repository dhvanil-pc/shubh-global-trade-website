import Image from "next/image";
import { CallButton } from "@/components/shared/call-buttons";
import { phoneRow, phoneRowButton, QuoteButton } from "@/components/shared/contact-buttons";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";

/** Points on the photo, in % of its width and height, with the box above or below. */
const LABELS = [
  { text: "Pressure vessel, 1,500 litres", x: 35.94, y: 34.58, side: "above" },
  { text: "Automatic control valve", x: 66.38, y: 47.92, side: "below" },
] as const;

const HERO_BUTTON = cn(phoneRowButton, "max-sm:min-h-14 max-sm:text-[min(1.125rem,4.9vw)]");

/** On phones the space above the photo is kept small, so the photo shows on the first screen. */
export function Hero() {
  const { hero } = homeContent;
  return (
    <section className="on-navy bg-navy text-white @container">
      <div className="grid lg:min-h-[min(39rem,calc(100svh-8rem))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] 2xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div className="pad-page-start flex flex-col justify-center py-7 pr-(--gutter) max-[22.5rem]:py-6 md:py-14 xl:pr-12">
          <h1 className="text-h1-home">{hero.h1}</h1>
          <p className="mt-5 max-w-[42ch] text-body-lg leading-[1.55] text-white max-md:mt-3.5 max-md:text-[clamp(1.03125rem,4.55vw,1.125rem)] max-md:leading-normal xl:mt-6">
            {hero.lead}
          </p>
          <div
            className={cn(
              "mt-8 flex flex-col gap-3 max-md:mt-5 sm:flex-row sm:flex-wrap lg:max-xl:flex-col xl:mt-10",
              phoneRow,
            )}
          >
            <QuoteButton size="hero" variant="inverse" className={cn(HERO_BUTTON, "sm:min-w-53")} />
            <CallButton size="hero" variant="outline-inverse" isShort="phone" className={HERO_BUTTON} />
          </div>
        </div>
        <figure className="relative">
          <div className="hero-fill overflow-hidden [container-type:size] max-lg:relative max-lg:aspect-[4/3] sm:max-lg:aspect-[16/9] lg:absolute lg:inset-0">
            <Image
              src="/images/projects/softener-and-carbon-filter.webp"
              alt="A completed installation: two blue pressure vessels with control valves, white pipework and a storage tank"
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 54vw, 100vw"
              className="object-cover"
            />
            <PhotoLabels />
          </div>
          <figcaption className="bg-white px-(--gutter) py-3 text-navy max-md:py-2.5 max-md:leading-snug md:absolute md:bottom-6 md:left-6 md:rounded-control md:px-5">
            <span className="block font-semibold max-md:text-[min(1rem,4.65vw)]">
              {hero.photoLabel.title}
            </span>
            <span className="block text-slate max-md:text-[min(0.9375rem,4.35vw)]">
              {hero.photoLabel.text}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/**
 * Real text pinned to points on the photo. The layer has the size the photo has after "object-cover"
 * (4:3, filling the frame), so the points stay in place at every crop while the text keeps its size.
 */
function PhotoLabels() {
  return (
    <div
      aria-hidden
      className="hero-labels pointer-events-none absolute top-1/2 left-1/2 aspect-[4/3] w-[max(100cqw,133.334cqh)] -translate-1/2 text-[min(0.9375rem,4.7cqw)] leading-tight font-semibold text-navy sm:text-[min(1rem,4.4cqw)] xl:text-[min(1.0625rem,4.4cqw)]"
    >
      {LABELS.map(({ text, x, y, side }) => (
        <div
          key={text}
          className={`absolute flex -translate-x-1/2 items-center ${side === "above" ? "-translate-y-full flex-col" : "flex-col-reverse"}`}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <span
            data-photo-label
            className="rounded-control bg-white px-2.5 py-1.5 whitespace-nowrap sm:px-3 sm:py-1.75 xl:px-3.5 xl:py-2"
          >
            {text}
          </span>
          <span className="relative h-[14cqh] w-0.5 bg-white">
            <span
              className={`absolute left-1/2 size-3 -translate-x-1/2 rounded-full bg-white ${side === "above" ? "-bottom-1.5" : "-top-1.5"}`}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
