import { z } from "zod";

/** Zod normally builds code at run time, which the site\'s content security policy forbids. */
z.config({ jitless: true });

/** Rules for the admin forms, shared by the browser and the server. */
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null)
    .nullable();

const slug = z
  .string()
  .trim()
  .min(1, "Enter a web address.")
  .max(80, "Use 80 characters or fewer.")
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Use small letters, numbers and single dashes, for example commercial-ro.",
  );

const lines = z
  .array(z.string().trim().min(1).max(200, "Keep each line under 200 characters."))
  .max(30, "Use 30 lines or fewer.");

const sortOrder = z
  .number("Enter a whole number.")
  .int("Enter a whole number.")
  .min(0, "Enter 0 or more.")
  .max(9999, "Enter 9999 or less.");

/** Only pictures that ship with the site or sit in our own Supabase bucket. The server checks the exact host. */
export const imageSchema = z.object({
  src: z
    .string()
    .regex(
      /^(\/images\/[\w./-]+|https?:\/\/[^/\s]+\/storage\/v1\/object\/public\/catalog\/[\w./-]+)$/,
      "This picture address is not allowed.",
    ),
  alt: z
    .string()
    .trim()
    .min(1, "Describe the photo in a few words.")
    .max(200, "Use 200 characters or fewer."),
  fit: z.enum(["cover", "contain"]),
});

const itemFields = {
  name: z.string().trim().min(1, "Enter a name.").max(120, "Use 120 characters or fewer."),
  slug,
  shortDescription: z
    .string()
    .trim()
    .min(1, "Enter a short description.")
    .max(200, "Use 200 characters or fewer."),
  description: z.string().trim().max(5000, "Use 5,000 characters or fewer."),
  images: z.array(imageSchema).max(6, "Use 6 photos or fewer."),
  seoTitle: optionalText(70, "Use 70 characters or fewer."),
  seoDescription: optionalText(170, "Use 170 characters or fewer."),
  sortOrder,
  isPublished: z.boolean(),
};

const capacity = z
  .number("Enter a whole number.")
  .int("Enter a whole number.")
  .min(1, "Enter 1 or more.")
  .max(1_000_000, "Enter 1,000,000 or less.")
  .nullable();

export const productSchema = z
  .object({
    ...itemFields,
    categoryId: z.guid().nullable(),
    serviceId: z.guid().nullable(),
    capacityLabel: optionalText(60, "Use 60 characters or fewer."),
    capacityMinLph: capacity,
    capacityMaxLph: capacity,
    features: lines,
    specifications: z
      .array(
        z.object({
          label: z.string().trim().min(1, "Enter a name.").max(80, "Use 80 characters or fewer."),
          value: z.string().trim().min(1, "Enter a value.").max(160, "Use 160 characters or fewer."),
        }),
      )
      .max(30, "Use 30 rows or fewer."),
    applications: lines,
  })
  .superRefine((value, context) => {
    const { capacityMinLph: min, capacityMaxLph: max } = value;
    if ((min === null) !== (max === null)) {
      context.addIssue({
        code: "custom",
        path: [min === null ? "capacityMinLph" : "capacityMaxLph"],
        message: "Fill in both the lowest and the highest capacity, or leave both empty.",
      });
    } else if (min !== null && max !== null && max < min) {
      context.addIssue({
        code: "custom",
        path: ["capacityMaxLph"],
        message: "This must be the same as or more than the lowest capacity.",
      });
    }
  });

export const serviceSchema = z.object({ ...itemFields, includes: lines, suitedFor: lines });

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(80, "Use 80 characters or fewer."),
  slug,
  description: z.string().trim().max(300, "Use 300 characters or fewer."),
  sortOrder,
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export type ProductValues = z.infer<typeof productSchema>;
export type ServiceValues = z.infer<typeof serviceSchema>;
export type CategoryValues = z.infer<typeof categorySchema>;
export type LoginValues = z.infer<typeof loginSchema>;

/** "Commercial RO Systems" becomes "commercial-ro-systems". */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}
