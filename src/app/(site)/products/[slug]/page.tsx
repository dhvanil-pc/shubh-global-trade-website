import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailableModels } from "@/components/catalog/available-models";
import { BLOCK, HEADING, TWO_UP } from "@/components/catalog/detail-layout";
import { ItemOpening } from "@/components/catalog/item-opening";
import { PlaceTiles } from "@/components/catalog/place-tiles";
import { RelatedProducts } from "@/components/catalog/related-products";
import { FeatureList, splitFeature } from "@/components/catalog/feature-list";
import { FoldOnPhone } from "@/components/catalog/fold-on-phone";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { hasSizeGuide, SizeGuide } from "@/components/catalog/size-guide";
import { SupportList } from "@/components/catalog/support-list";
import { SpecTable } from "@/components/catalog/spec-table";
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
import { getCatalog, getProduct } from "@/lib/catalog";
import { catalogMetadata } from "@/lib/seo/metadata";
import { productData } from "@/lib/seo/structured-data";
import { getSettings, getSiteContent } from "@/lib/site";
import { slugify } from "@/lib/slugify";
import { cn, paragraphs } from "@/lib/utils";
import type { Service } from "@/types/catalog";
import type { Project } from "@/types/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  return catalogMetadata(product, productPath(product.slug));
}

const TEXT = pageContent.product;

export default async function ProductPage({ params }: PageProps) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const [{ products, services, models }, settings, { projects }, { posts }] = await Promise.all([
    getCatalog(),
    getSettings(),
    getSiteContent(),
    getBlog(),
  ]);
  const guides = guidesFor(posts, [product.id]);
  const ownModels = models.filter((model) => model.productId === product.id);
  const structured = productData(product, ownModels, settings);
  const service = services.find((entry) => entry.id === product.serviceId);
  const { features, applications, specifications, images } = product;
  /* The same kind of system first; three are enough. */
  const related = products
    .filter((entry) => entry.id !== product.id)
    .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
    .slice(0, 3);
  /* The capacity already stands at the top, so the table does not repeat it. */
  const rows = specifications.filter((row) => row.value !== product.capacityLabel);
  /* The first photo is at the top already, so the gallery holds only the others. */
  const extraPhotos = images.slice(1);
  const hasGallery = extraPhotos.length > 0;

  return (
    <>
      {structured && <JsonLd data={structured} />}
      <ItemOpening
        name={product.name}
        slug={product.slug}
        intro={product.shortDescription}
        capacity={product.capacityLabel}
        images={images}
        highlights={features.slice(0, 3).map((line) => splitFeature(line).title)}
        crumbs={[
          { label: "Products", href: ROUTES.products },
          { label: product.name, href: productPath(product.slug) },
        ]}
        phone={settings.phone}
      />

      <section
        data-reveal=""
        aria-labelledby="about-heading"
        className={cn(BLOCK, (hasGallery || applications.length > 0) && TWO_UP)}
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
            {paragraphs(product.description || product.shortDescription).map((text) => (
              <p key={text}>{text}</p>
            ))}
            <AreasText areas={settings.areasServed} />
          </div>
          {hasGallery && applications.length > 0 && (
            <PlaceTiles title={TEXT.places} places={applications} className="mt-6" />
          )}
        </div>
        {!hasGallery && applications.length > 0 && (
          <PlaceTiles title={TEXT.places} places={applications} isTall />
        )}
      </section>

      <AvailableModels product={product} models={ownModels} />

      {(features.length > 0 || rows.length > 0) && (
        <div className="on-navy bg-navy-services">
          <div
            className={cn(
              BLOCK,
              "max-md:py-6",
              features.length > 0 && rows.length > 0 && TWO_UP,
              "max-md:gap-y-3",
            )}
          >
            {features.length > 0 && (
              <FoldOnPhone id="features-heading" title={TEXT.features}>
                <FeatureList features={features} />
              </FoldOnPhone>
            )}
            {rows.length > 0 && (
              <FoldOnPhone id="specs-heading" title={TEXT.specifications}>
                <SpecTable specifications={rows} />
              </FoldOnPhone>
            )}
          </div>
        </div>
      )}

      {hasSizeGuide(product) && <SizeGuide product={product} />}

      {service && (
        <Support service={service} project={projects.find((entry) => entry.productId === product.id)} />
      )}

      <ItemQuestions
        heading={TEXT.questions}
        questions={product.faqs}
        aside={guides.length > 0 && <ItemGuides posts={guides} />}
      />

      <ReasonsSection />

      {related.length > 0 && <RelatedProducts products={related} />}

      <CtaBand item={product} />
    </>
  );
}

/** Installation and care come from the matching service, so they are written once. */
function Support({ service, project }: { service: Service; project?: Project }) {
  return (
    <section data-reveal="" aria-labelledby="support-heading" className="bg-mist">
      <div className={cn(BLOCK, TWO_UP)}>
        <div className="max-w-[52ch]">
          <h2 id="support-heading" className={HEADING}>
            {TEXT.support}
          </h2>
          <p className="text-lede">{service.shortDescription}</p>
          <div className="mt-2 flex flex-wrap gap-x-7">
            <Link
              prefetch
              href={servicePath(service.slug)}
              className="text-link inline-flex min-h-11 items-center text-lede"
            >
              {service.name}
            </Link>
            {project && (
              <Link
                prefetch
                href={`${ROUTES.projects}#${slugify(project.groupName)}`}
                className="text-link inline-flex min-h-11 items-center text-lede"
              >
                {TEXT.projects}
              </Link>
            )}
          </div>
        </div>
        {service.includes.length > 0 && <SupportList items={service.includes} />}
      </div>
    </section>
  );
}
