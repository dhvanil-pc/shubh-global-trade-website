import Image from "next/image";
import { Reasons } from "@/components/shared/reasons";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { shopPlace } from "@/lib/site/contact";
import { cn, fill } from "@/lib/utils";

/**
 * Photos of the company's own work beside the benefits. No promises: terms depend on the job.
 * On phones the name comes first, then the photos in one low row, then the benefits.
 */
export async function WhyUs() {
  const { heading, intro } = homeContent.why;
  const place = shopPlace(await getSettings());
  return (
    <section aria-labelledby="why-heading" className="bg-mist">
      <div className="page-width section-space grid gap-x-14 md:gap-y-9 lg:grid-cols-2 xl:gap-x-18">
        <div
          data-reveal=""
          className="grid grid-cols-2 gap-3 max-md:order-3 max-md:mt-5 max-md:h-[min(12rem,50vw)] max-md:grid-cols-[2fr_1fr] max-md:grid-rows-2 max-md:gap-2 md:gap-4 md:max-lg:h-64 md:max-lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-[minmax(0,1.3fr)_minmax(0,1fr)]"
        >
          <WorkPhoto
            src="/images/projects/pool-filter-valves.webp"
            alt="White pipework with red valve handles in front of red pool filter vessels"
            sizes="(min-width: 1280px) 560px, (min-width: 1024px) 46vw, 60vw"
            className="max-md:row-span-2 lg:col-span-2"
          />
          <WorkPhoto
            src="/images/projects/ro-25-lph-unit.webp"
            alt="RO unit with three filter housings and pressure gauges on a blue frame"
            sizes="(min-width: 1280px) 275px, (min-width: 1024px) 23vw, 30vw"
          />
          <WorkPhoto
            src="/images/projects/utc-ro-system.webp"
            alt="White wall-mounted RO unit with a round storage tank"
            sizes="(min-width: 1280px) 275px, (min-width: 1024px) 23vw, 30vw"
            position="50% 45%"
          />
        </div>
        <div className="self-center max-md:contents">
          <h2 data-reveal="" id="why-heading" className="text-section leading-[1.05]">
            {heading}
          </h2>
          <p className="mt-2.5 max-w-[46ch] text-body-lg md:mt-3.5 leading-normal text-ink">
            {fill(intro, { place })}
          </p>
          <Reasons className="mt-7 max-md:order-4 max-md:mt-3 max-md:border-t-0" />
        </div>
      </div>
    </section>
  );
}

interface WorkPhotoProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  /** Part to keep when the photo is cropped, as a CSS object-position. */
  position?: string;
}

function WorkPhoto({ className, position, ...photo }: WorkPhotoProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-card bg-stage max-md:rounded-control", className)}>
      <Image {...photo} alt={photo.alt} fill className="object-cover" style={{ objectPosition: position }} />
    </div>
  );
}
