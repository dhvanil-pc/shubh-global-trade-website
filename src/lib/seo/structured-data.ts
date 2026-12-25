import type { Crumb } from "@/components/shared/breadcrumbs";
import { absoluteUrl, ROUTES, servicePath } from "@/config/routes";
import { SITE_URL } from "@/config/site";
import { mapPosition, openingRows } from "@/lib/site/contact";
import type { Service } from "@/types/catalog";
import type { SiteSettings } from "@/types/site";

const BUSINESS_ID = `${SITE_URL}/#business`;

/** Only facts that are also visible on the page. No ratings, prices or certificates. */
export function localBusinessData(settings: SiteSettings) {
  const position = mapPosition(settings.mapEmbedUrl);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: settings.companyName,
    url: SITE_URL,
    logo: absoluteUrl("/images/brand/logo.webp"),
    image: absoluteUrl("/images/brand/share.jpg"),
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.street,
      addressLocality: settings.city,
      addressRegion: settings.region,
      postalCode: settings.postalCode,
      addressCountry: "IN",
    },
    ...(position && { geo: { "@type": "GeoCoordinates", ...position } }),
    openingHoursSpecification: openingRows(settings.hours).flatMap(({ days, times }) =>
      times ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: days, ...times }] : [],
    ),
    areaServed: settings.areasServed,
    sameAs: [settings.facebookUrl, settings.instagramUrl].filter(Boolean),
  };
}

export function serviceData(service: Service, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.shortDescription,
    url: absoluteUrl(servicePath(service.slug)),
    areaServed: settings.areasServed,
    provider: {
      "@type": "LocalBusiness",
      "@id": BUSINESS_ID,
      name: settings.companyName,
      telephone: settings.phone,
    },
  };
}

export function breadcrumbData(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ label: "Home", href: ROUTES.home }, ...crumbs].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: absoluteUrl(crumb.href),
    })),
  };
}
