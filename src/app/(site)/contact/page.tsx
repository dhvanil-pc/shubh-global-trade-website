import { ContactForm } from "@/components/forms/contact-form";
import { FormHelp } from "@/components/forms/form-help";
import { WhatsAppButton } from "@/components/shared/call-buttons";
import { JsonLd } from "@/components/shared/json-ld";
import { MapEmbed } from "@/components/shared/map-embed";
import { PageHeader } from "@/components/shared/page-header";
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
import { fill } from "@/lib/utils";

export const generateMetadata = () => pageMetadata(ROUTES.contact);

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
      >
        <ul className="mt-3 flex flex-col flex-wrap md:mt-7 gap-x-10 md:flex-row xl:mt-9">
          {phones.map((phone) => (
            <li key={phone}>
              <a
                href={phoneHref(phone)}
                className="figures inline-block py-2 max-md:inline-flex max-md:min-h-11 max-md:items-center text-[min(8.5vw,clamp(1.75rem,1.4rem+1.2vw,2.25rem))] leading-none whitespace-nowrap underline-offset-8 hover:underline"
              >
                {formatPhone(phone)}
              </a>
            </li>
          ))}
        </ul>
        <WhatsAppButton size="lg" variant="inverse" className="mt-3 md:mt-7" />
      </PageHeader>

      <div className="page-width section-space grid gap-9 md:gap-14 lg:grid-cols-[1.25fr_1fr] xl:gap-24">
        <section aria-labelledby="form-heading" data-clear-contact-bar="">
          <h2 id="form-heading" className="mb-5 text-h2 md:mb-7">
            {content.formHeading}
          </h2>
          <ContactForm phone={formatPhone(settings.phone)} help={<FormHelp />} />
        </section>
        <div className="space-y-8 md:space-y-10">
          <section data-reveal="" aria-labelledby="visit-heading">
            <h2 id="visit-heading" className="mb-3 text-h3 md:mb-4">
              Find us
            </h2>
            <address className="max-w-[36ch] text-lede not-italic">{fullAddress(settings)}</address>
            <a
              href={directionsHref(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link mt-2 inline-flex min-h-11 items-center"
            >
              Get directions
            </a>
          </section>
          <section data-reveal="" aria-labelledby="hours-heading">
            <h2 id="hours-heading" className="mb-3 text-h3 md:mb-4">
              {content.hoursHeading}
            </h2>
            <dl className="border-t-2 border-navy">
              {openingRows(settings.hours).map((entry) => (
                <div
                  key={entry.label}
                  className="flex flex-wrap justify-between gap-x-6 border-b border-line py-3"
                >
                  <dt>{entry.label}</dt>
                  <dd className="figures text-navy">{entry.display}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section data-reveal="" aria-labelledby="email-heading">
            <h2 id="email-heading" className="mb-2 text-h3">
              Email
            </h2>
            <a
              href={`mailto:${settings.email}`}
              className="text-link inline-block py-2 text-lede wrap-anywhere max-md:py-2.5"
            >
              {settings.email}
            </a>
          </section>
        </div>
      </div>

      {settings.mapEmbedUrl && (
        <section data-reveal="" aria-label="Map">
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
