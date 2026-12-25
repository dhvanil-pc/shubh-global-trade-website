import { z } from "zod";
import { OPTIONAL_MENUS } from "@/config/navigation";
import { ownImageAddress } from "@/schemas/catalog";
import { isPhoneNumber, toInternational } from "@/schemas/inquiry";
import { WEEK } from "@/types/site";

/** Rules for projects, clients, questions, settings and the admin's own details. Shared by browser and server. */
const text = (max: number, whenEmpty: string) =>
  z.string().trim().min(1, whenEmpty).max(max, `Use ${max} characters or fewer.`);
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max} characters or fewer.`)
    .transform((value) => value || null)
    .nullable();

const listed = { sortOrder: z.number().int().min(0).max(9999), isPublished: z.boolean() };

/** A picture with its size. A form starts without one, so "nothing yet" is allowed in and refused on saving. */
const picture = (alt: z.ZodType<string, string>, whenEmpty: string) =>
  z
    .object({
      src: ownImageAddress,
      alt,
      width: z.number().int().min(1).max(10_000),
      height: z.number().int().min(1).max(10_000),
    })
    .nullable()
    .transform((value, context) => {
      if (value) return value;
      context.addIssue({ code: "custom", message: whenEmpty });
      return z.NEVER;
    });

export const projectSchema = z.object({
  headline: text(40, "Enter the size or the kind of system."),
  title: text(120, "Enter what you installed."),
  groupName: text(60, "Choose a group, or write a new one."),
  productId: z.guid().nullable(),
  image: picture(text(200, "Describe the photo in a few words."), "Add a photo."),
  focus: z.string().regex(/^\d{1,3}% \d{1,3}%$/),
  showOnHome: z.boolean(),
  ...listed,
});

export const clientSchema = z.object({
  name: text(80, "Enter the client's name."),
  detail: optional(80),
  logo: picture(z.string().max(200), "Add the logo."),
  ...listed,
});

export const faqSchema = z
  .object({
    question: text(160, "Enter the question."),
    answer: text(1000, "Enter the answer."),
    linkHref: z
      .string()
      .max(200)
      .regex(/^(\/[a-z0-9/-]*)?$/)
      .nullable(),
    linkLabel: optional(80),
    ...listed,
  })
  .transform((value, context) => {
    if (!value.linkHref) return { ...value, linkHref: null, linkLabel: null };
    if (!value.linkLabel)
      context.addIssue({ code: "custom", path: ["linkLabel"], message: "Enter the words of the link." });
    return value;
  });

const MAX_INQUIRY_EMAILS = 3;
const PHONE_HELP = "Enter a valid phone number, for example 98988 17740.";
const phone = z
  .string()
  .trim()
  .min(1, "Enter a phone number.")
  .refine(isPhoneNumber, PHONE_HELP)
  .transform(toInternational);

const socialLink = (site: string) =>
  z
    .string()
    .trim()
    .max(300)
    .nullable()
    .transform((value, context) => {
      if (!value) return null;
      const address = /^https?:\/\//.test(value) ? value.replace(/^http:/, "https:") : `https://${value}`;
      const host = URL.canParse(address) ? new URL(address).hostname : "";
      if (host === site || host.endsWith(`.${site}`)) return address;
      context.addIssue({ code: "custom", message: `Paste the address of your ${site} page.` });
      return z.NEVER;
    });

const MAP_START = "https://www.google.com/maps/embed?";
/** Google gives a whole piece of code to copy. The address is taken out of it. */
const mapLink = z
  .string()
  .trim()
  .max(3000)
  .nullable()
  .transform((value, context) => {
    if (!value) return null;
    const address = (/src="([^"]+)"/.exec(value)?.[1] ?? value).replaceAll("&amp;", "&");
    if (address.startsWith(MAP_START) && address.length <= 1000) return address;
    context.addIssue({
      code: "custom",
      message: "This is not a Google map code. Follow the steps above and paste the whole code.",
    });
    return z.NEVER;
  });

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter both times.");
const day = z
  .object({ opens: time, closes: time })
  .refine((value) => value.closes > value.opens, "The closing time must be after the opening time.")
  .nullable();

export const settingsSchema = z.object({
  companyName: text(80, "Enter the business name."),
  email: z.email("Enter a valid email address.").max(200),
  phone,
  phoneSecondary: z
    .string()
    .trim()
    .nullable()
    .refine((value) => !value || isPhoneNumber(value), PHONE_HELP)
    .transform((value) => (value ? toInternational(value) : null)),
  whatsappNumber: phone,
  whatsappMessage: z.string().trim().max(300, "Use 300 characters or fewer."),
  street: text(300, "Enter the address."),
  city: text(80, "Enter the city."),
  region: text(80, "Enter the state."),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6 numbers of the PIN code."),
  hours: z.object(
    Object.fromEntries(WEEK.map((name) => [name, day])) as Record<(typeof WEEK)[number], typeof day>,
  ),
  areasServed: z
    .array(text(60, "Enter a place."))
    .min(1, "Enter at least one place.")
    .max(12, "Use 12 places or fewer."),
  facebookUrl: socialLink("facebook.com"),
  instagramUrl: socialLink("instagram.com"),
  mapEmbedUrl: mapLink,
  // A box left empty is dropped, and the same address twice is kept once.
  inquiryEmails: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .max(200, "Use 200 characters or fewer.")
        .refine((value) => !value || z.email().safeParse(value).success, "Enter a valid email address."),
    )
    .max(MAX_INQUIRY_EMAILS)
    .transform((addresses) => [...new Set(addresses.filter(Boolean))]),
  // Anything that is not one of these menus is dropped, so the two fixed ones can never be hidden.
  hiddenMenus: z
    .array(z.string())
    .transform((hidden) => OPTIONAL_MENUS.map(({ href }) => href).filter((href) => hidden.includes(href))),
});

export const pageSeoSchema = z.object({
  title: text(70, "Enter a title."),
  description: text(170, "Enter a text."),
});

export const profileSchema = z.object({
  displayName: z.string().trim().max(60, "Use 60 characters or fewer."),
});

export const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password."),
    next: z.string().min(10, "Use 10 characters or more.").max(72, "Use 72 characters or fewer."),
    repeat: z.string(),
  })
  .refine((value) => value.next === value.repeat, {
    path: ["repeat"],
    message: "This is not the same as the new password.",
  });

export type ProjectValues = z.infer<typeof projectSchema>;
export type ClientValues = z.infer<typeof clientSchema>;
export type FaqValues = z.infer<typeof faqSchema>;
export type SettingsValues = z.infer<typeof settingsSchema>;
export type PageSeoValues = z.infer<typeof pageSeoSchema>;
export type PasswordValues = z.infer<typeof passwordSchema>;
