import type { Metadata } from "next";
import { ArrowDown } from "lucide-react";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { CtaBand } from "@/components/shared/cta-band";
import { ItemActions } from "@/components/shared/item-actions";
import { JobList } from "@/components/shared/job-list";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES, servicePath } from "@/config/routes";
import { pageMeta } from "@/content/page-meta";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo/metadata";
import { cn, paragraphs } from "@/lib/utils";
import type { CatalogImage, Service } from "@/types/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildMetadata({ ...pageMeta["/services"], path: ROUTES.services });

const CRUMBS = [{ label: "Services", href: ROUTES.services }];
const HEADER_IMAGE: CatalogImage = {
  src: "/images/projects/softener-front-view.webp",
  alt: "Two installed softener vessels with digital control valves and white pipework",
  fit: "cover",
};

export default async function ServicesPage() {
  const { services } = await getCatalog();
  const { h1, intro, support } = pageContent.services;
  return (
    <>
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} image={HEADER_IMAGE} />
      {services.length === 0 && (
        <div className="page-width section-space">
          <EmptyCatalog what="services" />
        </div>
      )}
      {services.length > 0 && (
        <>
          <ServiceMenu services={services} />
          <div className="page-width section-space space-y-4 max-md:pt-6 md:space-y-6 xl:space-y-10">
            {services.map((service, index) => (
              <ServiceCard key={service.id} service={service} isFlipped={index % 2 === 1} />
            ))}
          </div>
        </>
      )}

      <section aria-label="With every service" className="on-navy bg-blue text-white">
        <dl className="page-width grid gap-5 py-9 md:grid-cols-3 md:gap-10 md:py-20 xl:gap-16">
          {support.map((item) => (
            <div key={item.title}>
              <dt className="text-h3 font-bold [font-stretch:95%]">{item.title}</dt>
              <dd className="mt-0.5 md:mt-3">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <CtaBand />
    </>
  );
}

/** Jump links with a small picture, so a visitor finds the right service without reading the page.
 * Hidden on phones, where the first card follows straight after the header. */
function ServiceMenu({ services }: { services: Service[] }) {
  return (
    <nav aria-label="Choose a service" className="border-b border-line max-sm:hidden">
      <ul className="page-width grid gap-3 py-6 sm:grid-cols-2 lg:py-8 min-[72rem]:grid-cols-4">
        {services.map((service) => (
          <li key={service.id}>
            <a
              href={`#${service.slug}`}
              className="group flex h-full min-h-16 items-center gap-3 rounded-card border border-line bg-white p-2 pr-4 leading-tight font-semibold text-navy transition-colors duration-150 hover:border-blue hover:text-blue"
            >
              <CatalogPhoto
                image={service.images[0]}
                decorative
                stage
                sizes="64px"
                className="size-14 shrink-0 rounded-control"
              />
              <span className="min-w-0 grow">{service.name}</span>
              <ArrowDown aria-hidden className="size-5 shrink-0 stroke-[1.75] text-blue" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** One quiet panel per service: picture, name, use, the exact jobs, then the two buttons. */
function ServiceCard({ service, isFlipped }: { service: Service; isFlipped: boolean }) {
  return (
    <section
      id={service.slug}
      aria-labelledby={`${service.slug}-heading`}
      className="grid scroll-mt-28 overflow-hidden rounded-card bg-mist lg:grid-cols-2"
    >
      <CatalogPhoto
        image={service.images[0]}
        stage
        sizes="(min-width: 1280px) 620px, (min-width: 1024px) 48vw, 100vw"
        className={cn(
          "aspect-[2/1] md:aspect-[16/10] lg:aspect-auto lg:min-h-[28rem]",
          isFlipped && "lg:order-last",
        )}
      />
      <div className="flex flex-col justify-center p-[min(1rem,4.5vw)] md:p-9 xl:p-12">
        <h2 id={`${service.slug}-heading`} className="text-h2 max-md:text-[min(1.5rem,7.5vw)]">
          {service.name}
        </h2>
        <p className="mt-2 max-w-[48ch] text-body-lg md:mt-3 leading-normal text-ink">
          {paragraphs(service.description)[0] ?? service.shortDescription}
        </p>
        <JobList
          items={service.includes}
          className="mt-6 text-lede max-md:mt-3.5 max-md:space-y-1 max-md:text-base max-md:leading-normal"
        />
        <ItemActions
          slug={service.slug}
          name={service.name}
          href={servicePath(service.slug)}
          className="mt-4.5 max-w-md md:mt-8"
        />
      </div>
    </section>
  );
}
