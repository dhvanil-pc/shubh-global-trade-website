import { Clock, Landmark, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { FormHelp } from "@/components/forms/form-help";
import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { phoneRowCompact } from "@/components/shared/contact-buttons";
import { JsonLd } from "@/components/shared/json-ld";
import { MapEmbed } from "@/components/shared/map-embed";
import { PageHeader } from "@/components/shared/page-header";
import { GEM_SELLER_ID } from "@/config/company";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { localBusinessData } from "@/lib/seo/structured-data";
import { getSettings } from "@/lib/site";
import {
  directionsHref,
  formatPhone,
  fullAddress,
  openingRows,
  phoneHref,
  shopPlace,
} from "@/lib/site/contact";
import { cn, fill } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export const generateMetadata = () => pageMetadata(ROUTES.contact);

/** 44px high for a thumb on phones; the negative margin keeps that height out of the spacing. */
const DETAIL_LINK =
  "inline-flex items-center text-lede font-semibold text-navy transition-colors duration-150 hover:text-blue max-lg:-my-2 max-lg:min-h-11";
const HEADER_IMAGE: CatalogImage = {
  src: "/images/pages/phone-enquiry-office-desk.webp",
  alt: "Woman at an office desk talking on the phone, with a notebook in front of her",
  fit: "cover",
};
const CRUMBS = [{ label: "Contact", href: ROUTES.contact }];

export default async function ContactPage() {
  const settings = await getSettings();
  const content = pageContent.contact;
  const phones = [settings.phone, settings.phoneSecondary].filter((phone) => phone !== null);
  return (
    <>
      <JsonLd data={localBusinessData(settings)} />
      <PageHeader
        title={fill(content.h1, { company: settings.companyName })}
        intro={fill(content.intro, { place: shopPlace(settings) })}
        crumbs={CRUMBS}
        image={HEADER_IMAGE}
        isImageBeside
        imageClassName="[&_img]:object-[50%_22%]"
      >
        <div className="mt-5 flex flex-wrap gap-3 md:mt-7">
          <CallButton size="lg" variant="inverse" isShort="phone" className={phoneRowCompact} />
          <WhatsAppButton size="lg" variant="outline-inverse" className={phoneRowCompact} />
        </div>
      </PageHeader>

      <div className="page-width section-space grid items-start md:pb-14! xl:pb-16! gap-9 md:gap-12 lg:grid-cols-[1.35fr_1fr] xl:gap-16">
        <section aria-labelledby="form-heading" data-clear-contact-bar="">
          <h2 id="form-heading" className="mb-4 text-h2 md:mb-6">
            {content.formHeading}
          </h2>
          <ContactForm phone={formatPhone(settings.phone)} help={<FormHelp />} />
        </section>
        <section data-reveal="" aria-labelledby="details-heading">
          <h2 id="details-heading" className="mb-4 text-h2 md:mb-6">
            {content.detailsHeading}
          </h2>
          <dl className="divide-y divide-line border-t-2 border-b border-t-navy border-b-line">
            <Detail icon={Phone} name="Call us">
              <div className="flex flex-wrap gap-x-6 gap-y-1 max-lg:gap-y-4">
                {phones.map((phone) => (
                  <a key={phone} href={phoneHref(phone)} className={cn(DETAIL_LINK, "figures")}>
                    {formatPhone(phone)}
                  </a>
                ))}
              </div>
            </Detail>
            <Detail icon={Mail} name="Email">
              <a href={`mailto:${settings.email}`} className={cn(DETAIL_LINK, "wrap-anywhere")}>
                {settings.email}
              </a>
            </Detail>
            <Detail icon={MapPin} name="Visit our shop">
              <address className="max-w-[36ch] not-italic">{fullAddress(settings)}</address>
              <a
                href={directionsHref(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link inline-flex min-h-11 items-center lg:mt-1 lg:min-h-0"
              >
                Get directions
              </a>
            </Detail>
            <Detail icon={Clock} name={content.hoursHeading}>
              {openingRows(settings.hours).map((entry) => (
                <p
                  key={entry.label}
                  className="flex justify-between gap-x-6 py-0.5 max-sm:flex-col max-sm:py-1"
                >
                  <span>{entry.label}</span>
                  <span className="figures text-navy">{entry.display}</span>
                </p>
              ))}
            </Detail>
            <Detail icon={Landmark} name={pageContent.gem.label}>
              {pageContent.gem.idLabel}: <span className="figures text-navy">{GEM_SELLER_ID}</span>
            </Detail>
          </dl>
        </section>
      </div>

      {settings.mapEmbedUrl && (
        <section data-reveal="" aria-label="Map" className="page-width pb-11 md:pb-16 xl:pb-20">
          <MapEmbed
            src={settings.mapEmbedUrl}
            title={`Map showing ${settings.companyName}`}
            heading={content.mapHeading}
            note={content.mapNote}
          />
        </section>
      )}
    </>
  );
}

interface DetailProps {
  icon: LucideIcon;
  name: string;
  children: React.ReactNode;
}

function Detail({ icon: Icon, name, children }: DetailProps) {
  return (
    <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3.5 py-4 md:py-5">
      <dt className="contents">
        <Icon aria-hidden className="size-7 stroke-[1.6] text-blue" />
        <span className="text-lg leading-7 font-semibold text-navy">{name}</span>
      </dt>
      <dd className="col-start-2 mt-0.5">{children}</dd>
    </div>
  );
}
