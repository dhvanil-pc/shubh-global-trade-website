import Image from "next/image";
import { BenefitList, CompanyFigures } from "@/components/shared/company-proof";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { shopPlace } from "@/lib/site/contact";
import { cn, fill } from "@/lib/utils";

/**
 * Pictures of the kind of work the company does, beside the benefits. No promises: terms depend on the job.
 * On phones the name comes first, then the photos in one low row, then the benefits. On tablets the photos come last.
 */
export async function WhyUs() {
  const { heading, intro } = homeContent.why;
  const place = shopPlace(await getSettings());
  return (
    <section aria-labelledby="why-heading" className="bg-mist">
      <div className="page-width section-space grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:gap-x-18">
        <div
          data-reveal=""
          className="grid grid-cols-2 gap-3 max-md:order-2 max-md:mt-5 max-md:h-[min(12rem,50vw)] max-md:grid-cols-[2fr_1fr] max-md:grid-rows-2 max-md:gap-2 md:max-lg:order-last md:max-lg:mt-8 md:max-lg:h-64 md:max-lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-[minmax(0,1.2fr)_minmax(0,1fr)]"
        >
          <WorkPhoto
            src="/images/pages/ro-plant-consultation.webp"
            alt="Technician explaining an RO plant with blue filter housings to a customer"
            sizes="(min-width: 1280px) 640px, (min-width: 1024px) 52vw, 60vw"
            /* Below 1280 the frame is much narrower than the photo: keep the technician and the filters. */
            className="max-md:row-span-2 max-xl:[&_img]:object-left lg:col-span-2"
          />
          <WorkPhoto
            src="/images/pages/water-softener-valve-installation.webp"
            alt="Gloved hand turning a brass valve in front of two blue softener vessels"
            sizes="(min-width: 1280px) 295px, (min-width: 1024px) 23vw, 30vw"
            position="60% 50%"
          />
          <WorkPhoto
            src="/images/pages/home-ro-purifier-service.webp"
            alt="Technician changing a filter in a wall-mounted home RO purifier"
            sizes="(min-width: 1280px) 295px, (min-width: 1024px) 23vw, 30vw"
            position="55% 50%"
          />
        </div>
        <div className="max-md:contents lg:order-last">
          <div data-reveal="" className="max-md:order-1">
            <h2 id="why-heading" className="text-section leading-[1.05]">
              {heading}
            </h2>
            <p className="mt-2.5 max-w-[46ch] text-body-lg leading-normal text-ink md:mt-3.5">
              {fill(intro, { place })}
            </p>
            {/* The figures lead: they are the proof. Two by two, four in a row where there is room. */}
            <CompanyFigures className="mt-5 md:mt-7 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4" />
          </div>
          <BenefitList className="max-md:order-3 max-md:mt-3 md:mt-7" />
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
