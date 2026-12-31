import { z } from "zod";
import { menuFromRow, menuToRow } from "@/config/admin";
import { FIRST_LOGO, isFirstLogo, logoOnDarkFor } from "@/config/logo";
import type { Client, Faq, PageSeo, Project, SiteSettings, WebsiteSeo } from "@/types/site";

/** Database rows and their translation to the types used by the site. Rows are checked, not trusted. */
export const sizedImage = z.object({
  src: z.string().min(1),
  alt: z.string().default(""),
  width: z.number().positive(),
  height: z.number().positive(),
});

const listed = {
  id: z.string(),
  sort_order: z.number(),
  is_published: z.boolean(),
  // Some lists of the admin panel do not ask for it.
  updated_at: z.string().optional(),
};

const projectRow = z.object({
  ...listed,
  headline: z.string(),
  title: z.string(),
  group_name: z.string(),
  product_id: z.string().nullable(),
  image: sizedImage,
  focus: z.string(),
  show_on_home: z.boolean(),
});

const clientRow = z.object({
  ...listed,
  name: z.string(),
  detail: z.string().nullable(),
  logo: sizedImage,
});

const faqRow = z.object({
  ...listed,
  question: z.string(),
  answer: z.string(),
  link_label: z.string().nullable(),
  link_href: z.string().nullable(),
});

const settingsRow = z.object({
  company_name: z.string().min(1),
  email: z.string().min(1),
  phone: z.string().min(1),
  phone_secondary: z.string().nullable(),
  whatsapp_number: z.string().min(1),
  whatsapp_message: z.string(),
  address_street: z.string(),
  address_city: z.string(),
  address_region: z.string(),
  address_postal_code: z.string(),
  hours: z.record(z.string(), z.object({ opens: z.string(), closes: z.string() }).nullable()),
  areas_served: z.array(z.string()),
  facebook_url: z.string().nullable(),
  instagram_url: z.string().nullable(),
  map_embed_url: z.string().nullable(),
  // Missing in a database made before these settings existed.
  inquiry_emails: z.array(z.string()).default([]),
  hidden_menus: z.array(z.string()).default([]),
  logo: sizedImage.nullish(),
  logo_on_dark: sizedImage.nullish(),
});

// The pictures and codes are missing in a database made before they existed.
const pageRow = z.object({
  path: z.string(),
  title: z.string(),
  description: z.string(),
  share_image: sizedImage.nullish(),
});

const websiteSeoRow = z.object({
  share_image: sizedImage.nullish(),
  google_code: z.string().nullish(),
  bing_code: z.string().nullish(),
});

export function projectFromRow(input: unknown): Project {
  const row = projectRow.parse(input);
  return {
    id: row.id,
    headline: row.headline,
    title: row.title,
    groupName: row.group_name,
    productId: row.product_id,
    image: row.image,
    focus: row.focus,
    showOnHome: row.show_on_home,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

export function projectToRow(item: Omit<Project, "id">) {
  return {
    headline: item.headline,
    title: item.title,
    group_name: item.groupName,
    product_id: item.productId,
    image: item.image,
    focus: item.focus,
    show_on_home: item.showOnHome,
    sort_order: item.sortOrder,
    is_published: item.isPublished,
  };
}

export function clientFromRow(input: unknown): Client {
  const row = clientRow.parse(input);
  return {
    id: row.id,
    name: row.name,
    detail: row.detail,
    logo: row.logo,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
  };
}

export function clientToRow(item: Omit<Client, "id">) {
  return {
    name: item.name,
    detail: item.detail,
    logo: item.logo,
    sort_order: item.sortOrder,
    is_published: item.isPublished,
  };
}

export function faqFromRow(input: unknown): Faq {
  const row = faqRow.parse(input);
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    linkLabel: row.link_label,
    linkHref: row.link_href,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

export function faqToRow(item: Omit<Faq, "id">) {
  return {
    question: item.question,
    answer: item.answer,
    link_label: item.linkLabel,
    link_href: item.linkHref,
    sort_order: item.sortOrder,
    is_published: item.isPublished,
  };
}

export function settingsFromRow(input: unknown): SiteSettings {
  const row = settingsRow.parse(input);
  const logo = row.logo ?? FIRST_LOGO;
  return {
    companyName: row.company_name,
    logo,
    logoOnDark: logoOnDarkFor(logo, row.logo_on_dark ?? null),
    email: row.email,
    phone: row.phone,
    phoneSecondary: row.phone_secondary,
    whatsappNumber: row.whatsapp_number,
    whatsappMessage: row.whatsapp_message,
    street: row.address_street,
    city: row.address_city,
    region: row.address_region,
    postalCode: row.address_postal_code,
    hours: row.hours,
    areasServed: row.areas_served,
    facebookUrl: row.facebook_url,
    instagramUrl: row.instagram_url,
    mapEmbedUrl: row.map_embed_url,
    inquiryEmails: row.inquiry_emails,
    hiddenMenus: row.hidden_menus.map(menuFromRow),
  };
}

export function settingsToRow(item: SiteSettings) {
  return {
    company_name: item.companyName,
    // The first logo is part of the website, so the database only holds one that was added.
    logo: isFirstLogo(item.logo) ? null : item.logo,
    logo_on_dark: isFirstLogo(item.logoOnDark) ? null : item.logoOnDark,
    email: item.email,
    phone: item.phone,
    phone_secondary: item.phoneSecondary,
    whatsapp_number: item.whatsappNumber,
    whatsapp_message: item.whatsappMessage,
    address_street: item.street,
    address_city: item.city,
    address_region: item.region,
    address_postal_code: item.postalCode,
    hours: item.hours,
    areas_served: item.areasServed,
    facebook_url: item.facebookUrl,
    instagram_url: item.instagramUrl,
    map_embed_url: item.mapEmbedUrl,
    inquiry_emails: item.inquiryEmails,
    hidden_menus: item.hiddenMenus.map(menuToRow),
  };
}

export function pageFromRow(input: unknown): PageSeo {
  const { share_image, ...words } = pageRow.parse(input);
  return { ...words, shareImage: share_image ?? null };
}

/** These stand in the row of the business details, but have their own form, so saving one keeps the other. */
export function websiteSeoFromRow(input: unknown): WebsiteSeo {
  const row = websiteSeoRow.parse(input ?? {});
  return {
    shareImage: row.share_image ?? null,
    googleCode: row.google_code ?? null,
    bingCode: row.bing_code ?? null,
  };
}

export const websiteSeoToRow = (item: WebsiteSeo) => ({
  share_image: item.shareImage,
  google_code: item.googleCode,
  bing_code: item.bingCode,
});
