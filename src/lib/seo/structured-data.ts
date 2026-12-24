import type { Crumb } from "@/components/shared/breadcrumbs";
import { absoluteUrl, ROUTES, servicePath } from "@/config/routes";
import { settings } from "@/config/settings";
import type { Service } from "@/types/catalog";

const BUSINESS_ID = `${settings.siteUrl}/#business`;

/** Only facts that are also visible on the page. No ratings, prices or certificates. */
export function localBusinessData() {
  const { address, map, social } = settings;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: settings.companyName,
    url: settings.siteUrl,
    logo: absoluteUrl("/images/brand/logo.png"),
    image: absoluteUrl("/images/brand/share.jpg"),
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street,
      addressLocality: address.city,
      addressRegion: address.region,
      postalCode: address.postalCode,
      addressCountry: address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: Number(map.latitude), longitude: Number(map.longitude) },
    openingHoursSpecification: settings.hours.map((entry) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: entry.days,
      opens: entry.opens,
      closes: entry.closes,
    })),
    areaServed: settings.areasServed,
    sameAs: [social.facebook, social.instagram].filter(Boolean),
  };
}

export function serviceData(service: Service) {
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
