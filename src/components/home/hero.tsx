import Image from "next/image";
import { CallButton } from "@/components/shared/call-buttons";
import { phoneRow, phoneRowCompact, QuoteButton } from "@/components/shared/contact-buttons";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { cn, fill } from "@/lib/utils";

/** Points on the photo, in % of its width and height, with the box above or below. */
const LABELS = [
  { text: "RO membranes", x: 52.84, y: 36.6, side: "above" },
  { text: "Cartridge filters", x: 57.86, y: 70.3, side: "below" },
] as const;

/** On phones the space above the photo is kept small, so the photo shows on the first screen. */
export async function Hero() {
  const { hero } = homeContent;
  const { companyName } = await getSettings();
  return (
    <section className="on-navy bg-navy text-white @container">
      <div className="grid lg:min-h-[min(39rem,calc(100svh-8rem))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] 2xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div className="pad-page-start flex flex-col justify-center py-5 pr-(--gutter) max-[359px]:py-3 md:py-14 xl:pr-12">
          {/* The smallest phones are tighter here, so the photo still starts on the first screen. */}
          <p className="mb-2 text-base font-semibold text-sky max-md:mb-1.5 max-md:leading-normal max-[359px]:mb-0.5 max-[359px]:text-sm md:text-xl xl:mb-3">
            {fill(hero.welcome, { company: companyName })}
          </p>
          <h1 className="text-h1-home">{hero.h1}</h1>
          <p className="mt-5 max-w-[42ch] text-[clamp(1.0625rem,1rem+0.25vw,1.25rem)] leading-[1.55] text-white max-md:mt-2.5 max-md:text-[0.9375rem] max-md:leading-normal xl:mt-6">
            {hero.lead}
          </p>
          <div
            className={cn(
              "mt-8 flex flex-col gap-3 max-md:mt-4 max-[359px]:mt-3 sm:flex-row sm:flex-wrap lg:max-xl:flex-col xl:mt-10",
              phoneRow,
            )}
          >
            <QuoteButton size="hero" variant="inverse" className={cn(phoneRowCompact, "md:min-w-53")} />
            <CallButton size="hero" variant="outline-inverse" isShort="phone" className={phoneRowCompact} />
          </div>
        </div>
        <figure className="relative">
          <div className="hero-fill overflow-hidden [container-type:size] max-lg:relative max-lg:aspect-[3/2] lg:absolute lg:inset-0">
            <Image
              src="/images/pages/technician-ro-plant-inspection.webp"
              alt="Technician checking an RO plant with white membrane housings, blue cartridge filters and two blue pressure vessels"
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) max(54vw, 890px), 100vw"
              className="object-cover object-[75%_38%]"
            />
            <PhotoLabels />
          </div>
        </figure>
      </div>
    </section>
  );
}

/**
 * Real text pinned to points on the photo. The layer has the size the photo has after "object-cover"
 * (1495:1052, filling the frame) and the same position (75% 38%, which keeps the technician in view), so the points stay in place at every crop while the text keeps its size.
 */
function PhotoLabels() {
  return (
    <div
      aria-hidden
      className="hero-labels pointer-events-none absolute top-[38%] left-3/4 aspect-[1495/1052] w-[max(100cqw,142.11cqh)] -translate-x-3/4 -translate-y-[38%] text-[min(0.9375rem,4.7cqw)] leading-tight font-semibold text-navy sm:text-[min(1rem,4.4cqw)] xl:text-[min(1.0625rem,4.4cqw)]"
    >
      {LABELS.map(({ text, x, y, side }) => (
        <div
          key={text}
          className={`absolute flex -translate-x-1/2 items-center ${side === "above" ? "-translate-y-full flex-col" : "flex-col-reverse"}`}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <span
            data-photo-label
            className="rounded-control bg-white px-2 py-1 whitespace-nowrap sm:px-3 sm:py-1.75 xl:px-3.5 xl:py-2"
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
