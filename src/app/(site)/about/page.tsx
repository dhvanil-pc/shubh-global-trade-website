import type { Metadata } from "next";
import Image from "next/image";
import { ClientLogos } from "@/components/shared/client-logos";
import { CtaBand } from "@/components/shared/cta-band";
import { PageHeader } from "@/components/shared/page-header";
import { Reasons } from "@/components/shared/reasons";
import { ROUTES } from "@/config/routes";
import { homeContent } from "@/content/home";
import { pageMeta } from "@/content/page-meta";
import { pageContent } from "@/content/pages";
import { buildMetadata } from "@/lib/seo/metadata";
import type { CatalogImage } from "@/types/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildMetadata({ ...pageMeta["/about"], path: ROUTES.about });

const CRUMBS = [{ label: "About", href: ROUTES.about }];
const HEADER_IMAGE: CatalogImage = {
  src: "/images/projects/pool-filter-valves.webp",
  alt: "White pipework with red valve handles in front of red pool filter vessels",
  fit: "cover",
};

export default function AboutPage() {
  const { h1, lead, storyHeading, story, mission, vision, values } = pageContent.about;
  const beliefs = [{ title: "Our mission", text: mission }, { title: "Our vision", text: vision }, ...values];
  return (
    <>
      <PageHeader title={h1} intro={lead} crumbs={CRUMBS} image={HEADER_IMAGE} />

      <div className="page-width section-space">
        <section
          aria-labelledby="story-heading"
          className="grid gap-x-16 gap-y-3 md:gap-y-5 lg:grid-cols-[20rem_minmax(0,1fr)]"
        >
          <h2 id="story-heading" className="text-h2">
            {storyHeading}
          </h2>
          <div className="max-w-[52ch] space-y-4 text-body-lg leading-[1.55]">
            {story.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </section>
        <section
          aria-labelledby="why-heading"
          className="mt-9 grid gap-x-16 gap-y-4 md:mt-12 md:gap-y-7 lg:grid-cols-[20rem_minmax(0,1fr)] xl:mt-16"
        >
          <div>
            <h2 id="why-heading" className="text-h2">
              {homeContent.why.heading}
            </h2>
            <p className="mt-3 text-lede text-ink">{homeContent.why.intro}</p>
          </div>
          <Reasons />
        </section>
      </div>

      <section aria-label="Mission, vision and values" className="bg-mist @container">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[3/2] md:aspect-[4/3] lg:aspect-auto lg:min-h-[36rem]">
            <Image
              src="/images/projects/ro-50-lph-cooler-80-litre.webp"
              alt="Wall-mounted RO system above a water cooler in a canteen"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[50%_45%]"
            />
          </div>
          <div className="pad-page-end flex flex-col justify-center gap-5 py-9 md:gap-7 max-lg:pl-(--gutter) md:py-16 lg:pl-14 xl:pl-20">
            {beliefs.map((item) => (
              <div key={item.title}>
                <h2 className="text-h3">{item.title}</h2>
                <p className="mt-1 max-w-[54ch] text-slate md:mt-2">{item.text}</p>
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
