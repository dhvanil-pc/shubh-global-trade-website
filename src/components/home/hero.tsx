import Image from "next/image";
import { CallButton } from "@/components/shared/call-buttons";
import { phoneRow, phoneRowEqual, QuoteButton } from "@/components/shared/contact-buttons";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { cn, fill } from "@/lib/utils";

/**
 * The words at the left, the whole plant at the right (the owner's brief of 31 December 2026: nothing drawn over the
 * photo, and nothing of the machine cut off). The machine fills the photo (2.05:1) from its top to its bottom and
 * from 14% to 88% of its width, so only its empty sides may be cut and a frame is never narrower than 5:3. That is
 * why the photo keeps its own shape on wide screens instead of filling the height beside the words.
 * On phones and tablets the photo is a card of its own, in line with the words, with room on all sides: from edge to
 * edge it touched the buttons and the strip below, which the owner found cluttered. There it keeps its own shape,
 * so nothing of it is cut, and its low frame keeps the whole photo on the first screen of a phone.
 */
export async function Hero() {
  const { hero } = homeContent;
  const { companyName } = await getSettings();
  return (
    <section className="on-navy bg-navy text-white @container">
      <div className="grid lg:grid-cols-[minmax(0,0.79fr)_minmax(0,1fr)] lg:items-center">
        {/* Phones (the owner's brief of 31 December 2026): 24px above the words, 8, 12 and 20px between them and
            20px above the photo. The smallest phones are tighter, so the photo still fits on the first screen. */}
        <div className="pad-page-start flex flex-col justify-center pt-6 pb-5 pr-(--gutter) max-[359px]:pt-4 max-[359px]:pb-3 md:py-10 xl:py-12 xl:pr-12">
          <p className="mb-2 text-base font-semibold text-sky max-md:text-[0.9375rem] max-md:leading-normal max-md:font-medium max-[359px]:mb-1 max-[359px]:text-sm md:text-xl xl:mb-3">
            {fill(hero.welcome, { company: companyName })}
          </p>
          <h1 className="text-h1-home lg:max-xl:text-[2.25rem]">{hero.h1}</h1>
          <p className="mt-5 max-w-[42ch] text-[clamp(1.0625rem,1rem+0.25vw,1.25rem)] leading-[1.55] text-white max-md:mt-3 max-md:text-base max-md:leading-normal max-[359px]:mt-2.5 max-[359px]:text-[0.9375rem] xl:mt-6">
            {hero.lead}
          </p>
          <div
            className={cn(
              "mt-8 flex flex-col gap-3 max-md:mt-5 max-[359px]:mt-4 sm:flex-row sm:flex-wrap lg:max-xl:flex-col xl:mt-10",
              phoneRow,
              "max-sm:gap-3",
            )}
          >
            <QuoteButton size="hero" variant="inverse" className={cn(phoneRowEqual, "md:min-w-53")} />
            <CallButton size="hero" variant="outline-inverse" isShort="phone" className={phoneRowEqual} />
          </div>
        </div>
        <div className="hero-fill relative aspect-[1796/876] overflow-hidden bg-stage max-lg:mx-(--gutter) max-lg:rounded-card max-md:rounded-raised lg:my-10 lg:aspect-[5/3] lg:rounded-l-raised min-[137.5rem]:aspect-[1796/876]">
          {/* From 1024 wider than its frame, where the empty sides are cut, so "sizes" asks for that width. Below
              that the frame has the shape of the photo: as wide as the page less its two margins. */}
          <Image
            src="/images/pages/commercial-ro-plant-front-view.webp"
            alt="Commercial RO plant on a steel frame, seen from the front: pump, control panel, two cartridge filters and two blue pressure vessels"
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 69vw, (min-width: 768px) 94vw, calc(100vw - 2.5rem)"
            className="object-cover object-[55%_50%]"
          />
        </div>
      </div>
    </section>
  );
}
