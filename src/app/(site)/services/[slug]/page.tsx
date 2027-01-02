import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BLOCK, HEADING, TWO_UP } from "@/components/catalog/detail-layout";
import { ItemOpening } from "@/components/catalog/item-opening";
import { PlaceTiles } from "@/components/catalog/place-tiles";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { RelatedProducts } from "@/components/catalog/related-products";
import { SupportList } from "@/components/catalog/support-list";
import { AreasText } from "@/components/shared/areas-text";
import { CtaBand } from "@/components/shared/cta-band";
import { ItemGuides } from "@/components/shared/item-guides";
import { ItemQuestions } from "@/components/shared/item-questions";
import { JsonLd } from "@/components/shared/json-ld";
import { ReasonsSection } from "@/components/shared/reasons";
import { productPath, ROUTES, servicePath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getBlog } from "@/lib/blog";
import { guidesFor } from "@/lib/blog/listing";
import { getCatalog, getService } from "@/lib/catalog";
import { byCapacity } from "@/lib/catalog/specs";
import { catalogMetadata } from "@/lib/seo/metadata";
import { serviceData } from "@/lib/seo/structured-data";
import { getSiteContent } from "@/lib/site";
import { cn, paragraphs } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const TEXT = pageContent.service;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = await getService((await params).slug);
  if (!service) notFound();
  return catalogMetadata(service, servicePath(service.slug));
}

export default async function ServicePage({ params }: PageProps) {
  const service = await getService((await params).slug);
  if (!service) notFound();

  const [{ products }, { settings, faqs }, { posts }] = await Promise.all([
    getCatalog(),
    getSiteContent(),
    getBlog(),
  ]);
  const ownProducts = products.filter((product) => product.serviceId === service.id);
  const guides = guidesFor(posts, [service.id, ...ownProducts.map(({ id }) => id)]);
  /* Three are enough, as on a product page. */
  const related = byCapacity(ownProducts).slice(0, 3);
  /* Questions from the FAQs page that link to this service or to one of its products. */
  const ownPages = [servicePath(service.slug), ...ownProducts.map(({ slug }) => productPath(slug))];
  const questions = faqs
    .filter(({ linkHref }) => linkHref && ownPages.includes(linkHref))
    .map((faq) => (faq.linkHref === ownPages[0] ? { ...faq, linkLabel: null, linkHref: null } : faq));
  const { includes, suitedFor, images } = service;
  /* The first photo is at the top already, so the gallery holds only the others. */
  const extraPhotos = images.slice(1);
  const hasGallery = extraPhotos.length > 0;

  return (
    <>
      <JsonLd data={serviceData(service, settings)} />
      <ItemOpening
        name={service.name}
        slug={service.slug}
        intro={service.shortDescription}
        images={images}
        highlights={includes.slice(0, 3)}
        crumbs={[
          { label: "Services", href: ROUTES.services },
          { label: service.name, href: servicePath(service.slug) },
        ]}
        phone={settings.phone}
      />

      <section
        data-reveal=""
        aria-labelledby="about-heading"
        className={cn(BLOCK, (hasGallery || suitedFor.length > 0) && TWO_UP)}
      >
        {hasGallery && (
          <div className="min-w-0 max-lg:order-last lg:sticky lg:top-24">
            <ProductGallery images={extraPhotos} />
          </div>
        )}
        <div className="min-w-0">
          <h2 id="about-heading" className={HEADING}>
            {TEXT.about}
          </h2>
          <div className="max-w-[62ch] space-y-3 text-lede">
            {paragraphs(service.description || service.shortDescription).map((text) => (
              <p key={text}>{text}</p>
            ))}
            <AreasText areas={settings.areasServed} />
          </div>
          {hasGallery && suitedFor.length > 0 && (
            <PlaceTiles title={TEXT.suitedFor} places={suitedFor} className="mt-6" />
          )}
        </div>
        {!hasGallery && suitedFor.length > 0 && (
          <PlaceTiles title={TEXT.suitedFor} places={suitedFor} isTall />
        )}
      </section>

      {includes.length > 0 && (
        <section data-reveal="" aria-labelledby="included-heading" className="on-navy bg-navy-services">
          <div className={BLOCK}>
            <h2 id="included-heading" className={HEADING}>
              {TEXT.includes}
            </h2>
            <SupportList items={includes} isWide />
          </div>
        </section>
      )}

      <ItemQuestions
        heading={TEXT.questions}
        questions={questions}
        aside={guides.length > 0 && <ItemGuides posts={guides} />}
      />

      <ReasonsSection />

      {related.length > 0 && <RelatedProducts products={related} />}

      <CtaBand item={service} />
    </>
  );
}
