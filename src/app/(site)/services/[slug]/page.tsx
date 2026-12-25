import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductLinks } from "@/components/catalog/product-links";
import { RuledList } from "@/components/catalog/ruled-list";
import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { EnquireButton, phoneRow, phoneRowButton } from "@/components/shared/contact-buttons";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES, servicePath } from "@/config/routes";
import { getCatalog, getService } from "@/lib/catalog";
import { byCapacity } from "@/lib/catalog/specs";
import { catalogMetadata } from "@/lib/seo/metadata";
import { serviceData } from "@/lib/seo/structured-data";
import { getSettings } from "@/lib/site";
import { areasText } from "@/lib/site/contact";
import { cn, paragraphs } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = await getService((await params).slug);
  if (!service) notFound();
  return catalogMetadata(service, servicePath(service.slug));
}

export default async function ServicePage({ params }: PageProps) {
  const service = await getService((await params).slug);
  if (!service) notFound();

  const [{ products }, settings] = await Promise.all([getCatalog(), getSettings()]);
  const related = byCapacity(products.filter((product) => product.serviceId === service.id));
  const crumbs = [
    { label: "Services", href: ROUTES.services },
    { label: service.name, href: servicePath(service.slug) },
  ];

  return (
    <>
      <JsonLd data={serviceData(service, settings)} />
      <PageHeader
        title={service.name}
        intro={service.shortDescription}
        crumbs={crumbs}
        image={service.images[0]}
      >
        <div
          className={cn("mt-7 flex flex-col gap-3 max-md:mt-4.5 sm:flex-row sm:flex-wrap xl:mt-9", phoneRow)}
        >
          <EnquireButton
            variant="inverse"
            item={service.slug}
            name={service.name}
            className="max-sm:w-full"
          />
          <CallButton isShort variant="outline-inverse" className={phoneRowButton} />
          <WhatsAppButton
            variant="outline-inverse"
            message={`Hi, I would like to know about ${service.name}.`}
            className={phoneRowButton}
          />
        </div>
      </PageHeader>

      <div className="page-width section-space grid gap-9 md:gap-14 lg:grid-cols-2 xl:gap-20">
        <section data-reveal="" aria-labelledby="included-heading">
          <h2 id="included-heading" className="mb-4 text-h2 md:mb-6">
            What we do
          </h2>
          <RuledList items={service.includes} className="text-lg" />
        </section>
        <section data-reveal="" aria-labelledby="how-heading">
          <h2 id="how-heading" className="mb-4 text-h2 md:mb-6">
            How we help
          </h2>
          <div className="max-w-[58ch] space-y-4 text-lede">
            {paragraphs(service.description).map((text) => (
              <p key={text}>{text}</p>
            ))}
            {service.suitedFor.length > 0 && (
              <p>Suitable for: {service.suitedFor.join(", ").toLowerCase()}.</p>
            )}
            <p>{areasText(settings.areasServed)}</p>
          </div>
        </section>
        {related.length > 0 && (
          <section data-reveal="" aria-labelledby="related-heading" className="lg:col-span-2">
            <h2 id="related-heading" className="mb-4 text-h2 md:mb-6">
              Related products
            </h2>
            <ProductLinks products={related} />
          </section>
        )}
      </div>
      <CtaBand item={service} />
    </>
  );
}
