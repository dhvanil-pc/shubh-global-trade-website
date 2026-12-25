import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { ItemActions } from "@/components/shared/item-actions";
import { JobList } from "@/components/shared/job-list";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { ROUTES, servicePath } from "@/config/routes";
import { homeContent } from "@/content/home";
import type { Service } from "@/types/catalog";

export function ServicesOverview({ services }: { services: Service[] }) {
  const { heading, intro, link } = homeContent.services;
  return (
    <section aria-labelledby="services-heading">
      <div className="page-width section-space">
        <SectionHeading
          id="services-heading"
          heading={heading}
          intro={intro}
          action={
            services.length > 0 && (
              <Button asChild size="lg" className="max-md:w-full">
                <Link prefetch href={ROUTES.services}>
                  {link}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            )
          }
        >
          {services.length > 0 ? (
            <ul className="grid gap-3.5 sm:gap-5 lg:grid-cols-2 xl:gap-7">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </ul>
          ) : (
            <EmptyCatalog what="services" />
          )}
        </SectionHeading>
      </div>
    </section>
  );
}

/**
 * One quiet panel without inner frames: picture, name, the exact jobs, then the two buttons.
 * On phones the picture is small and stands beside the name, which keeps the four services short.
 * The last photo of a service is the one from a real site, when there is one.
 */
function ServiceCard({ service }: { service: Service }) {
  return (
    <li
      data-reveal=""
      className="group relative flex flex-wrap items-stretch overflow-hidden rounded-card bg-mist max-sm:grid max-sm:grid-cols-[min(5.5rem,22vw)_minmax(0,1fr)] max-sm:gap-x-[min(0.875rem,3.5vw)] max-sm:p-[min(1rem,4.5vw)]"
    >
      <CatalogPhoto
        image={service.images.at(-1)}
        decorative
        stage
        sizes="(min-width: 1024px) 230px, (min-width: 640px) 36vw, 88px"
        className="photo-zoom max-sm:aspect-square max-sm:self-start max-sm:rounded-control sm:w-[37%]"
      />
      <div className="flex min-w-0 grow basis-60 flex-col p-[min(1.25rem,5vw)] max-sm:contents sm:max-w-[63%] md:p-7">
        <h3 className="text-card underline-offset-4 group-hover:underline max-sm:self-center">
          {service.name}
        </h3>
        <JobList
          items={service.includes}
          className="mt-4 mb-6 max-sm:col-span-full max-sm:mt-3 max-sm:mb-4 max-sm:space-y-1 max-sm:leading-normal"
        />
        <ItemActions
          slug={service.slug}
          name={service.name}
          href={servicePath(service.slug)}
          coversCard
          className="mt-auto max-sm:col-span-full"
        />
      </div>
    </li>
  );
}
