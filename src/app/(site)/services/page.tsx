import { EmptyCatalog } from "@/components/catalog/empty-catalog";
import { ItemSheet, SHEET_LIST, SHEETS, SHEETS_START } from "@/components/catalog/item-sheet";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { JumpNav } from "@/components/shared/jump-nav";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES, servicePath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo/metadata";
import { listData } from "@/lib/seo/structured-data";
import { cn, paragraphs } from "@/lib/utils";

export const generateMetadata = () => pageMetadata(ROUTES.services);

const CRUMBS = [{ label: "Services", href: ROUTES.services }];
export default async function ServicesPage() {
  const { services } = await getCatalog();
  const { h1, intro, support } = pageContent.services;
  return (
    <>
      {services.length > 0 && <JsonLd data={listData(services, servicePath)} />}
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} />
      {services.length === 0 && (
        <div className="page-width section-space">
          <EmptyCatalog what="services" />
        </div>
      )}
      {services.length > 0 && (
        <div>
          {services.length > 1 && (
            <JumpNav
              label="Choose a service"
              items={services.map((service) => ({ id: service.slug, name: service.name }))}
            />
          )}
          <div className={cn("page-width section-space", SHEETS, SHEETS_START)}>
            {services.map((service, index) => (
              <ItemSheet
                key={service.id}
                id={service.slug}
                name={service.name}
                slug={service.slug}
                href={servicePath(service.slug)}
                image={service.images[0]}
                text={paragraphs(service.description)[0] ?? service.shortDescription}
                nameAs="h2"
                isFlipped={index % 2 === 1}
                isFirst={index === 0}
              >
                <ul className={SHEET_LIST}>
                  {service.includes.map((job) => (
                    <li key={job} className="border-b border-line py-2.5 text-navy">
                      {job}
                    </li>
                  ))}
                </ul>
              </ItemSheet>
            ))}
          </div>
        </div>
      )}

      <section aria-label="With every service" className="on-navy bg-blue text-white">
        <dl className="page-width grid gap-5 py-9 md:grid-cols-3 md:gap-10 md:py-14 xl:gap-16">
          {support.map((item) => (
            <div data-reveal="" key={item.title}>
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
