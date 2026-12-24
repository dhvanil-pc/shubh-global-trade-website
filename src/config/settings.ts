/**
 * Central business settings. Every public business detail on the site comes from here.
 * Change values in `.env.local`; the defaults below are the verified details from the original site.
 * Next.js only exposes NEXT_PUBLIC_ values that are written out in full, so each one is read by name.
 */
function text(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

/** An explicitly empty value ("") switches an optional detail off. */
function optional(value: string | undefined, fallback: string): string | null {
  if (value === undefined) return fallback;
  return value.trim() || null;
}

const DEFAULT_MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3667.400790745133!2d72.60184090942441!3d23.19206007896798!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c2b72239e3a83%3A0xb9aac5caba0c6cdb!2sShubh%20Aqua%20Service!5e0!3m2!1sen!2sin!4v1762621301425!5m2!1sen!2sin";

export const settings = {
  companyName: text(process.env.NEXT_PUBLIC_COMPANY_NAME, "Shubh Global Trade"),
  siteUrl: text(process.env.NEXT_PUBLIC_SITE_URL, "https://shubhglobaltrade.com").replace(/\/+$/, ""),
  email: text(process.env.NEXT_PUBLIC_BUSINESS_EMAIL, "info@shubhglobal.com"),
  phone: text(process.env.NEXT_PUBLIC_BUSINESS_PHONE, "+919898817740"),
  phoneSecondary: optional(process.env.NEXT_PUBLIC_BUSINESS_PHONE_SECONDARY, "+919712132122"),
  whatsappNumber: text(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, "+919898817740"),
  whatsappMessage: text(
    process.env.NEXT_PUBLIC_WHATSAPP_MESSAGE,
    "Hi, I need help with a water treatment system.",
  ),
  address: {
    street: text(
      process.env.NEXT_PUBLIC_ADDRESS_STREET,
      "Shop No 17, Shiv Sahjananad, Near Shree Hari Eureka, Opposite Haridev Aatreya, Aatreya Road, Sargasan",
    ),
    city: text(process.env.NEXT_PUBLIC_ADDRESS_CITY, "Gandhinagar"),
    region: text(process.env.NEXT_PUBLIC_ADDRESS_REGION, "Gujarat"),
    postalCode: text(process.env.NEXT_PUBLIC_ADDRESS_POSTAL_CODE, "382421"),
    country: "IN",
  },
  /** Opening hours as published on the original contact page. */
  hours: [
    {
      label: "Monday to Saturday",
      display: "9:30 AM to 6:00 PM",
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:30",
      closes: "18:00",
    },
    { label: "Sunday", display: "9:30 AM to 1:00 PM", days: ["Sunday"], opens: "09:30", closes: "13:00" },
  ],
  areasServed: ["Gandhinagar", "Ahmedabad", "Gujarat"],
  social: {
    facebook: optional(process.env.NEXT_PUBLIC_FACEBOOK_URL, "https://www.facebook.com/shubh_aqua_service"),
    instagram: optional(process.env.NEXT_PUBLIC_INSTAGRAM_URL, "https://www.instagram.com/shubhglobaltrade/"),
  },
  map: {
    embedUrl: optional(process.env.NEXT_PUBLIC_MAP_EMBED_URL, DEFAULT_MAP_EMBED),
    latitude: text(process.env.NEXT_PUBLIC_MAP_LATITUDE, "23.19206007896798"),
    longitude: text(process.env.NEXT_PUBLIC_MAP_LONGITUDE, "72.60184090942441"),
  },
} as const;

/** "+919898817740" becomes "+91 98988 17740". Other formats are returned unchanged. */
export function formatPhone(phone: string): string {
  const match = /^\+91(\d{5})(\d{5})$/.exec(phone);
  return match ? `+91 ${match[1]} ${match[2]}` : phone;
}

export function phoneHref(phone: string = settings.phone): string {
  return `tel:${phone}`;
}

export function whatsappHref(message: string = settings.whatsappMessage): string {
  return `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function directionsHref(): string {
  return `https://www.google.com/maps/search/?api=1&query=${settings.map.latitude}%2C${settings.map.longitude}`;
}

export function fullAddress(): string {
  const { street, city, region, postalCode } = settings.address;
  return `${street}, ${city}, ${region} ${postalCode}`;
}
