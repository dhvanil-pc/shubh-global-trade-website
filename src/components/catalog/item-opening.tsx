import { Phone } from "lucide-react";
import { Breadcrumbs, type Crumb } from "@/components/shared/breadcrumbs";
import { EnlargePhoto } from "@/components/catalog/photo-viewer";
import { WhatsAppButton } from "@/components/shared/call-buttons";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { EnquireButton, phoneRow, phoneRowButton } from "@/components/shared/contact-buttons";
import { JsonLd } from "@/components/shared/json-ld";
import { homeContent } from "@/content/home";
import { breadcrumbData } from "@/lib/seo/structured-data";
import { formatPhone, phoneHref } from "@/lib/site/contact";
import { cn, fill } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

interface ItemOpeningProps {
  name: string;
  slug: string;
  intro: string;
  capacity?: string | null;
  /** The first one is shown; pressing it opens all of them in full. */
  images: CatalogImage[];
  /** Three short points under the text. Hidden on phones. */
  highlights: string[];
  crumbs: Crumb[];
  phone: string;
}

/** The top of a product page and of a service page: photo, name, what it is, and how to ask. */
export function ItemOpening(props: ItemOpeningProps) {
  const { name, slug, intro, capacity, images, highlights, crumbs, phone } = props;
  return (
    <div className="@container">
      <JsonLd data={breadcrumbData(crumbs)} />
      {/* On wide screens the opening grows with the photo (35.7vw is two thirds of its width), so a 3:2 photo
          keeps its top and bottom, but it never fills more than the first screen. */}
      <div className="grid lg:min-h-[max(34rem,min(35.7vw,100svh-10rem))] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="relative grid max-lg:order-last">
          <CatalogPhoto
            image={images[0]}
            priority
            stage
            sizes="(min-width: 1024px) max(54vw, 816px), 100vw"
            className="aspect-[5/4] lg:aspect-auto"
          />
          {images.length > 0 && <EnlargePhoto images={images} />}
        </div>
        <div className="pad-page-end pt-3 pb-6 max-lg:pl-(--gutter) md:py-10 lg:flex lg:flex-col lg:pl-14 xl:py-12 xl:pl-20">
          <Breadcrumbs items={crumbs} />
          <div className="mt-2 md:mt-6 lg:my-auto lg:py-8">
            <h1 className="text-h1">{name}</h1>
            {capacity && (
              <p className="figures mt-2.5 text-title md:mt-4 leading-none text-blue">{capacity}</p>
            )}
            <p className="mt-5 max-w-[48ch] text-body-lg text-ink max-md:mt-2.5 max-md:leading-normal">
              {intro}
            </p>
            {highlights.length > 0 && (
              <ul aria-label="Highlights" className="mt-4 flex flex-wrap gap-2 max-md:hidden">
                {highlights.map((text) => (
                  <li key={text} className="rounded-control bg-mist px-3 py-1.5 text-navy">
                    {text}
                  </li>
                ))}
              </ul>
            )}
            <div className={cn("mt-7 flex flex-col gap-3 max-md:mt-4.5 sm:flex-row xl:mt-9", phoneRow)}>
              <EnquireButton
                size="lg"
                item={slug}
                name={name}
                className={cn(phoneRowButton, "sm:min-w-44")}
              />
              <WhatsAppButton
                size="lg"
                message={fill(homeContent.cta.whatsappItem, { name })}
                className={phoneRowButton}
              />
            </div>
            <a
              href={phoneHref(phone)}
              className="text-link mt-2 inline-flex min-h-11 items-center gap-2.5 max-md:hidden"
            >
              <Phone aria-hidden className="size-5 shrink-0" />
              Or call {formatPhone(phone)}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
