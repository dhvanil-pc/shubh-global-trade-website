import type { Crumb } from "@/components/shared/breadcrumbs";
import { GEM_SELLER_ID } from "@/config/company";
import { absoluteUrl, postPath, productPath, ROUTES, servicePath } from "@/config/routes";
import { SITE_URL } from "@/config/site";
import { pageContent } from "@/content/pages";
import type { LivePost } from "@/lib/blog";
import { changedAt } from "@/lib/blog/dates";
import { directionsHref, mapPoint, openingRows } from "@/lib/site/contact";
import type { Product, ProductModel, Service } from "@/types/catalog";
import type { Faq, SiteSettings } from "@/types/site";

const BUSINESS_ID = `${SITE_URL}/#business`;
/** How Google wants a day written on which the shop stays closed. */
const CLOSED = { opens: "00:00", closes: "00:00" };

/** What Google asks for wherever a LocalBusiness is named, also beside a service or a price. */
const businessBasics = (settings: SiteSettings) => ({
  "@id": BUSINESS_ID,
  name: settings.companyName,
  url: SITE_URL,
  telephone: settings.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: settings.street,
    addressLocality: settings.city,
    addressRegion: settings.region,
    postalCode: settings.postalCode,
    addressCountry: "IN",
  },
});

/** Only facts that are also visible on the page. No ratings, prices or certificates. */
export function localBusinessData(settings: SiteSettings) {
  const point = mapPoint(settings);
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    ...businessBasics(settings),
    logo: new URL(settings.logo.src, SITE_URL).href,
    image: absoluteUrl("/images/brand/share.jpg"),
    email: settings.email,
    identifier: { "@type": "PropertyValue", name: pageContent.gem.idLabel, value: GEM_SELLER_ID },
    hasMap: directionsHref(settings),
    /* The pin of the map on the contact page, so the shop is found where the map shows it. */
    ...(point && { geo: { "@type": "GeoCoordinates", ...point } }),
    openingHoursSpecification: openingRows(settings.hours).map(({ days, times }) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days,
      ...(times ?? CLOSED),
    })),
    areaServed: settings.areasServed,
    sameAs: [settings.facebookUrl, settings.instagramUrl].filter(Boolean),
  };
}

/** Tells search engines the name of the website. On the homepage only. */
export function websiteData(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: settings.companyName,
    url: SITE_URL,
    inLanguage: "en-IN",
    publisher: { "@id": BUSINESS_ID },
  };
}

/** "₹45,000" gives 45000. "From ₹45,000" or "On request" is not one price, so it gives nothing. */
export function plainRupees(price: string | null): number | null {
  const digits = /^(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d{1,2})?)(?:\s*\/-)?$/i.exec(price?.trim() ?? "")?.[1];
  const value = Number(digits?.replaceAll(",", ""));
  return value > 0 ? value : null;
}

/**
 * Google accepts a product only with a price, a review or a rating. So this appears by itself when the owner
 * gives a model of the Product Range a price, and until then there is nothing.
 */
export function productData(product: Product, models: ProductModel[], settings: SiteSettings) {
  const url = absoluteUrl(productPath(product.slug));
  const offers = models.flatMap((model) => {
    const price = plainRupees(model.price);
    return price === null
      ? []
      : [
          {
            "@type": "Offer",
            name: model.name,
            price,
            priceCurrency: "INR",
            url,
            seller: { "@type": "LocalBusiness", ...businessBasics(settings) },
          },
        ];
  });
  if (offers.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    url,
    image: product.images.map((image) => new URL(image.src, SITE_URL).href),
    offers,
  };
}

/** The products or services of an overview page, in the order shown. */
export function listData(items: { name: string; slug: string }[], pathOf: (slug: string) => string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(pathOf(item.slug)),
    })),
  };
}

/** Google stopped showing these in May 2026. Other search engines and AI assistants may still read them. */
export function faqData(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function serviceData(service: Service, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.shortDescription,
    url: absoluteUrl(servicePath(service.slug)),
    ...(service.images[0] && { image: new URL(service.images[0].src, SITE_URL).href }),
    areaServed: settings.areasServed,
    provider: { "@type": "LocalBusiness", ...businessBasics(settings) },
  };
}

/** One post. The company stands as its writer, as on the page, unless the owner names a person. */
export function postData(post: LivePost, settings: SiteSettings, category?: string) {
  const company = {
    "@type": "Organization",
    "@id": BUSINESS_ID,
    name: settings.companyName,
    url: SITE_URL,
    logo: new URL(settings.logo.src, SITE_URL).href,
  };
  const url = post.canonicalUrl ?? absoluteUrl(postPath(post.slug));
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.name,
    description: post.shortDescription,
    url,
    mainEntityOfPage: url,
    ...(post.image && { image: new URL(post.image.src, SITE_URL).href }),
    datePublished: post.publishAt,
    dateModified: changedAt(post),
    inLanguage: "en-IN",
    wordCount: post.wordCount,
    ...(category && { articleSection: category }),
    author: post.author ? { "@type": "Person", name: post.author, worksFor: company } : company,
    publisher: company,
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
