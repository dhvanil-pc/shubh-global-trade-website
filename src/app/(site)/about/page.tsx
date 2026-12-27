import Image from "next/image";
import { BadgeCheck, Eye, Target, Users } from "lucide-react";
import { ClientLogos } from "@/components/shared/client-logos";
import { BenefitList, CompanyFigures } from "@/components/shared/company-proof";
import { CtaBand } from "@/components/shared/cta-band";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { homeContent } from "@/content/home";
import { pageContent } from "@/content/pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSettings } from "@/lib/site";
import { shopPlace } from "@/lib/site/contact";
import { fill } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export const generateMetadata = () => pageMetadata(ROUTES.about);

const CRUMBS = [{ label: "About", href: ROUTES.about }];
/** In the order they are shown: mission, vision, quality, customers. */
const BELIEF_ICONS = [Target, Eye, BadgeCheck, Users];
const HEADER_IMAGE: CatalogImage = {
  src: "/images/pages/ro-plant-inspection-two-technicians.webp",
  alt: "Two technicians in white helmets going through a checklist in front of an RO plant with blue vessels",
  fit: "cover",
};

export default async function AboutPage() {
  const settings = await getSettings();
  const details = { company: settings.companyName, place: shopPlace(settings) };
  const { h1, lead, storyHeading, story, mission, vision, values } = pageContent.about;
  const beliefs = [
    { title: "Our mission", text: mission },
    { title: "Our vision", text: vision },
    ...values,
  ].map((item, index) => ({ ...item, Icon: BELIEF_ICONS[index] ?? BadgeCheck }));
  return (
    <>
      <PageHeader title={h1} intro={fill(lead, details)} crumbs={CRUMBS} image={HEADER_IMAGE} />

      <div className="page-width section-space grid gap-x-14 gap-y-9 md:gap-y-12 lg:grid-cols-2 xl:gap-x-18">
        <section data-reveal="" aria-labelledby="story-heading">
          <h2 id="story-heading" className="text-h2">
            {storyHeading}
          </h2>
          <div className="mt-3 max-w-[52ch] space-y-4 text-body-lg leading-[1.55] md:mt-4">
            {story.map((text) => (
              <p key={text}>{fill(text, details)}</p>
            ))}
          </div>
        </section>
        <section aria-labelledby="why-heading">
          <div data-reveal="">
            <h2 id="why-heading" className="text-h2">
              {homeContent.why.heading}
            </h2>
            <CompanyFigures className="mt-4 md:mt-5 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-[repeat(4,auto)] xl:justify-between" />
          </div>
          <BenefitList className="mt-4 md:mt-6" />
        </section>
      </div>

      <section aria-label="Mission, vision and values" className="bg-mist @container">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[3/2] md:aspect-[4/3] lg:aspect-auto lg:min-h-[30rem]">
            <Image
              src="/images/pages/water-sample-vial-softener-vessels.webp"
              alt="Gloved hand holding a small glass vial of blue test water, with blue softener vessels behind"
              fill
              sizes="(min-width: 1024px) max(50vw, 760px), 100vw"
              className="object-cover"
            />
          </div>
          <div className="pad-page-end flex flex-col justify-center gap-5 py-9 md:gap-7 max-lg:pl-(--gutter) md:py-16 lg:pl-14 xl:pl-20">
            {beliefs.map(({ title, text, Icon }) => (
              <div data-reveal="" key={title} className="flex gap-3.5 md:gap-5">
                <Icon aria-hidden className="size-8 shrink-0 stroke-[1.6] text-blue md:size-9" />
                <div className="min-w-0">
                  <h2 className="text-h3">{title}</h2>
                  <p className="mt-1 max-w-[54ch] text-ink md:mt-1.5">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ClientLogos />
      <CtaBand />
    </>
  );
}
