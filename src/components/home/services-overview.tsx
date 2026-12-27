import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { OverviewCard } from "@/components/shared/overview-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { ROUTES, servicePath } from "@/config/routes";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";
import type { Service } from "@/types/catalog";

/** Up to four services stand in one row. More of them fill rows of three, and what is left over shares wide rows. */
function placeOf(index: number, count: number) {
  const left = count - index;
  const wideOnes = count > 4 ? [0, 4, 2][count % 3] : 0;
  return { md: count % 2 === 1 && left === 1, xl: left <= wideOnes };
}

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
            <ul
              className={cn(
                "grid gap-4 md:grid-cols-2 md:gap-4.5 xl:gap-7",
                services.length > 4 ? "xl:grid-cols-6" : "xl:grid-cols-4",
              )}
            >
              {services.map((service, index) => {
                const wideFrom = placeOf(index, services.length);
                return (
                  // The last photo of a service is the one from a real site, when there is one.
                  <OverviewCard
                    key={service.id}
                    name={service.name}
                    slug={service.slug}
                    href={servicePath(service.slug)}
                    image={service.images.at(-1)}
                    text={service.shortDescription}
                    wideFrom={wideFrom}
                    className={cn(
                      "bg-mist",
                      wideFrom.md && "md:max-xl:col-span-2",
                      services.length > 4 && (wideFrom.xl ? "xl:col-span-3" : "xl:col-span-2"),
                    )}
                  />
                );
              })}
            </ul>
          ) : (
            <EmptyCatalog what="services" />
          )}
        </SectionHeading>
      </div>
    </section>
  );
}
