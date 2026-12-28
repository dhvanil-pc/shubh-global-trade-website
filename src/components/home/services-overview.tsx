import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { OverviewCards } from "@/components/shared/overview-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { ROUTES, servicePath } from "@/config/routes";
import { homeContent } from "@/content/home";
import type { Service } from "@/types/catalog";

export function ServicesOverview({ services }: { services: Service[] }) {
  const { heading, intro, link } = homeContent.services;
  return (
    <section aria-labelledby="services-heading" className="bg-navy-services">
      <div className="page-width section-space">
        <SectionHeading
          id="services-heading"
          heading={heading}
          intro={intro}
          isOnNavy
          action={
            services.length > 0 && (
              <Button asChild size="lg" variant="inverse" className="max-md:w-full">
                <Link prefetch href={ROUTES.services}>
                  {link}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            )
          }
        >
          {services.length > 0 ? (
            <OverviewCards
              isRaised
              items={services.map(({ id, name, slug, images, shortDescription }) => ({
                id,
                name,
                slug,
                href: servicePath(slug),
                image: images[0],
                text: shortDescription,
              }))}
            />
          ) : (
            <EmptyCatalog what="services" />
          )}
        </SectionHeading>
      </div>
    </section>
  );
}
