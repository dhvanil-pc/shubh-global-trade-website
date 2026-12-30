import { FIRST_LOGO, FIRST_LOGO_ON_DARK } from "@/config/logo";
import type { SiteSettings } from "@/types/site";

const WORKDAY = { opens: "09:30", closes: "18:00" };

/**
 * Business details as published on the original website.
 * The saved copy: the start content of the database, and what visitors see when it cannot be reached.
 * Change them in the admin panel, under Website Settings.
 */
export const savedSettings: SiteSettings = {
  companyName: "Shubh Global Trade",
  logo: FIRST_LOGO,
  logoOnDark: FIRST_LOGO_ON_DARK,
  email: "info@shubhglobaltrade.com",
  phone: "+919898817740",
  phoneSecondary: "+919712132122",
  whatsappNumber: "+919898817740",
  whatsappMessage: "Hi, I need help with a water treatment system.",
  street:
    "Shop No 17, Shiv Sahjananad, Near Shree Hari Eureka, Opposite Haridev Aatreya, Aatreya Road, Sargasan",
  city: "Gandhinagar",
  region: "Gujarat",
  postalCode: "382419",
  hours: {
    Monday: WORKDAY,
    Tuesday: WORKDAY,
    Wednesday: WORKDAY,
    Thursday: WORKDAY,
    Friday: WORKDAY,
    Saturday: WORKDAY,
    Sunday: { opens: "09:30", closes: "13:00" },
  },
  areasServed: ["Gandhinagar", "Ahmedabad", "Gujarat"],
  facebookUrl: "https://www.facebook.com/shubh_aqua_service",
  instagramUrl: "https://www.instagram.com/shubhglobaltrade/",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3667.400790745133!2d72.60184090942441!3d23.19206007896798!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c2b72239e3a83%3A0xb9aac5caba0c6cdb!2sShubh%20Aqua%20Service!5e0!3m2!1sen!2sin!4v1762621301425!5m2!1sen!2sin",
  inquiryEmails: [],
  hiddenMenus: [],
};
