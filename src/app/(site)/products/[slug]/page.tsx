import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CapacityStrip } from "@/components/catalog/capacity-strip";
import { ProductLinks } from "@/components/catalog/product-links";
import { RuledList } from "@/components/catalog/ruled-list";
import { SpecTable } from "@/components/catalog/spec-table";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { WhatsAppButton } from "@/components/shared/call-buttons";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { EnquireButton, phoneRow, phoneRowButton } from "@/components/shared/contact-buttons";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { productPath, ROUTES, servicePath } from "@/config/routes";
import { getCatalog, getProduct } from "@/lib/catalog";
import { byCapacity } from "@/lib/catalog/specs";
import { catalogMetadata } from "@/lib/seo/metadata";
import { breadcrumbData } from "@/lib/seo/structured-data";
import { getSettings } from "@/lib/site";
import { areasText } from "@/lib/site/contact";
import { cn, paragraphs } from "@/lib/utils";
import type { CatalogImage, Product } from "@/types/catalog";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  return catalogMetadata(product, productPath(product.slug));
}

export default async function ProductPage({ params }: PageProps) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const [{ products, services }, settings] = await Promise.all([getCatalog(), getSettings()]);
  const service = services.find((entry) => entry.id === product.serviceId);
  const others = byCapacity(products).filter((entry) => entry.id !== product.id);
  const morePhotos = product.images.slice(1);

  return (
    <>
      <ProductOpening product={product} />
      <CapacityStrip product={product} />

      <div className="page-width section-space grid gap-9 md:gap-14 lg:grid-cols-2 xl:gap-20">
        {product.specifications.length > 0 && (
          <section data-reveal="" aria-labelledby="specs-heading">
            <h2 id="specs-heading" className="mb-4 text-h2 md:mb-6">
              Specifications
            </h2>
            <SpecTable specifications={product.specifications} />
          </section>
        )}
        {product.features.length > 0 && (
          <section data-reveal="" aria-labelledby="features-heading">
            <h2 id="features-heading" className="mb-4 text-h2 md:mb-6">
              Features
            </h2>
            <RuledList items={product.features} />
          </section>
        )}
      </div>

      <div className="page-width grid items-start gap-9 pb-11 md:gap-14 md:pb-20 lg:grid-cols-2 xl:gap-20 xl:pb-28">
        {morePhotos.length > 0 && <SitePhotos images={morePhotos} />}
        <div
          className={cn(
            "grid gap-9 md:gap-14",
            morePhotos.length === 0 && "lg:col-span-2 lg:grid-cols-2 xl:gap-20",
          )}
        >
          <section data-reveal="" aria-labelledby="about-heading">
            <h2 id="about-heading" className="mb-4 text-h2 md:mb-6">
              About this system
            </h2>
            <div className="max-w-[58ch] space-y-4 text-lede">
              {paragraphs(product.description).map((text) => (
                <p key={text}>{text}</p>
              ))}
              <p>{areasText(settings.areasServed)}</p>
              {service && (
                <p>
                  For installation, maintenance and annual contracts, see{" "}
                  <Link prefetch href={servicePath(service.slug)} className="text-link">
                    {service.name}
                  </Link>
                  .
                </p>
              )}
            </div>
          </section>
          {product.applications.length > 0 && (
            <section data-reveal="" aria-labelledby="applications-heading">
              <h2 id="applications-heading" className="mb-4 text-h2 md:mb-6">
                Where it is used
              </h2>
              <RuledList items={product.applications} />
            </section>
          )}
        </div>
      </div>

      {others.length > 0 && (
        <nav aria-labelledby="others-heading" className="page-width pb-11 md:pb-20 xl:pb-28">
          <h2 id="others-heading" className="mb-4 text-h2 md:mb-6">
            Other sizes and systems
          </h2>
          <ProductLinks products={others} />
        </nav>
      )}
      <CtaBand item={product} />
    </>
  );
}

/** Further photos in upright frames, each with its description in words. */
function SitePhotos({ images }: { images: CatalogImage[] }) {
  return (
    <ul className={cn("grid gap-x-3 gap-y-5 md:gap-x-6 md:gap-y-8", images.length > 1 && "grid-cols-2")}>
      {images.map((image) => (
        <li key={image.src}>
          <figure>
            <CatalogPhoto
              image={image}
              decorative
              stage
              sizes={images.length > 1 ? "(min-width: 1280px) 300px, 48vw" : "(min-width: 1024px) 48vw, 92vw"}
              className={cn(
                "rounded-control",
                images.length > 1 ? "aspect-[4/5] md:aspect-[3/5]" : "aspect-[4/3] lg:aspect-[8/9]",
              )}
            />
            <figcaption className="mt-3 leading-snug text-slate max-md:mt-2 max-md:text-[0.9375rem]">
              {image.alt}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

function ProductOpening({ product }: { product: Product }) {
  const crumbs = [
    { label: "Products", href: ROUTES.products },
    { label: product.name, href: productPath(product.slug) },
  ];
  return (
    <div className="@container">
      <JsonLd data={breadcrumbData(crumbs)} />
      <div className="grid lg:min-h-[34rem] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <CatalogPhoto
          image={product.images[0]}
          priority
          stage
          sizes="(min-width: 1024px) 54vw, 100vw"
          className="aspect-[3/2] max-lg:order-last md:aspect-[4/3] lg:aspect-auto"
        />
        <div className="pad-page-end pt-3 pb-6 max-lg:pl-(--gutter) md:py-10 lg:flex lg:flex-col lg:pl-14 xl:py-12 xl:pl-20">
          <Breadcrumbs items={crumbs} />
          <div className="mt-2 md:mt-6 lg:my-auto lg:py-8">
            <h1 className="text-h1">{product.name}</h1>
            {product.capacityLabel && (
              <p className="figures mt-2.5 text-title md:mt-4 leading-none text-blue">
                {product.capacityLabel}
              </p>
            )}
            <p className="mt-5 max-w-[48ch] text-body-lg text-ink max-md:mt-2.5 max-md:leading-normal">
              {product.shortDescription}
            </p>
            <div className={cn("mt-7 flex flex-col gap-3 max-md:mt-4.5 sm:flex-row xl:mt-9", phoneRow)}>
              <EnquireButton
                size="lg"
                item={product.slug}
                name={product.name}
                className={cn(phoneRowButton, "sm:min-w-44")}
              />
              <WhatsAppButton
                size="lg"
                message={`Hi, I would like details of ${product.name}.`}
                className={phoneRowButton}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
