import { z } from "zod";

/** Zod normally builds code at run time, which the site's content security policy forbids. */
z.config({ jitless: true });

/** Rules for the admin forms, shared by the browser and the server. */
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null)
    .nullable();

export const slug = z
  .string()
  .trim()
  .min(1, "Enter a page address, for example commercial-ro.")
  .max(80, "Too long. Use 80 letters or fewer.")
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Use small letters, numbers and single dashes, for example commercial-ro.",
  );

const lines = z
  .array(z.string().trim().min(1).max(200, "Too long. Use 200 letters or fewer in one line."))
  .max(30, "Too many. Use 30 lines or fewer.");

const sortOrder = z
  .number("Enter a whole number.")
  .int("Enter a whole number.")
  .min(0, "Enter 0 or more.")
  .max(9999, "Enter 9999 or less.");

/** Only pictures that ship with the site or sit in our own Supabase bucket. The server checks the exact host. */
export const ownImageAddress = z
  .string()
  .regex(
    /^(\/images\/[\w./-]+|https?:\/\/[^/\s]+\/storage\/v1\/object\/public\/catalog\/[\w./-]+)$/,
    "This picture address is not allowed.",
  );

const imageSchema = z.object({
  src: ownImageAddress,
  alt: z
    .string()
    .trim()
    .min(1, "Describe the photo in a few words.")
    .max(200, "Too long. Use 200 letters or fewer."),
  fit: z.enum(["cover", "contain"]),
  focus: z.enum(["left", "right"]).optional(),
});

const itemFields = {
  name: z.string().trim().min(1, "Enter a name.").max(120, "Too long. Use 120 letters or fewer."),
  slug,
  shortDescription: z
    .string()
    .trim()
    .min(1, "Enter a subtitle.")
    .max(200, "Too long. Use 200 letters or fewer."),
  description: z.string().trim().max(5000, "Too long. Use 5,000 letters or fewer."),
  images: z.array(imageSchema).max(6, "Use 6 photos or fewer."),
  sortOrder,
  isPublished: z.boolean(),
};

const capacity = z
  .number("Enter a whole number.")
  .int("Enter a whole number.")
  .min(1, "Enter 1 or more.")
  .max(1_000_000, "Enter 1,000,000 or less.")
  .nullable();

const specificationRows = z
  .array(
    z.object({
      label: z.string().trim().min(1, "Enter the detail.").max(80, "Too long. Use 80 letters or fewer."),
      value: z.string().trim().min(1, "Enter the value.").max(160, "Too long. Use 160 letters or fewer."),
    }),
  )
  .max(30, "Use 30 rows or fewer.");

export const productSchema = z
  .object({
    ...itemFields,
    categoryId: z.guid().nullable(),
    serviceId: z.guid().nullable(),
    capacityLabel: optionalText(60, "Too long. Use 60 letters or fewer."),
    capacityMinLph: capacity,
    capacityMaxLph: capacity,
    features: lines,
    specifications: specificationRows,
    applications: lines,
    capacityOptions: z
      .array(
        z.object({
          size: z.string().trim().min(1, "Enter a size.").max(80, "Too long. Use 80 letters or fewer."),
          suits: z
            .string()
            .trim()
            .min(1, "Say who it suits.")
            .max(200, "Too long. Use 200 letters or fewer."),
        }),
      )
      .max(12, "Use 12 rows or fewer."),
    faqs: z
      .array(
        z.object({
          question: z
            .string()
            .trim()
            .min(1, "Enter a question.")
            .max(160, "Too long. Use 160 letters or fewer."),
          answer: z
            .string()
            .trim()
            .min(1, "Enter an answer.")
            .max(1000, "Too long. Use 1,000 letters or fewer."),
        }),
      )
      .max(10, "Use 10 questions or fewer."),
  })
  .superRefine((value, context) => {
    const { capacityMinLph: min, capacityMaxLph: max } = value;
    if ((min === null) !== (max === null)) {
      context.addIssue({
        code: "custom",
        path: [min === null ? "capacityMinLph" : "capacityMaxLph"],
        message: "Fill in both the smallest and the largest size, or leave both empty.",
      });
    } else if (min !== null && max !== null && max < min) {
      context.addIssue({
        code: "custom",
        path: ["capacityMaxLph"],
        message: "The largest size must be the same as the smallest, or more.",
      });
    }
  });

export const modelSchema = z.object({
  productId: z.guid("Choose a product."),
  name: itemFields.name,
  shortDescription: z.string().trim().max(200, "Too long. Use 200 letters or fewer."),
  capacity: optionalText(60, "Too long. Use 60 letters or fewer."),
  price: optionalText(40, "Too long. Use 40 letters or fewer."),
  images: itemFields.images,
  specifications: specificationRows,
  features: lines,
  sortOrder,
  isPublished: z.boolean(),
});

export const serviceSchema = z.object({ ...itemFields, includes: lines, suitedFor: lines });

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(80, "Too long. Use 80 letters or fewer."),
  slug,
  description: z.string().trim().max(300, "Too long. Use 300 letters or fewer."),
  sortOrder,
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").max(200),
  password: z.string().min(1, "Enter your password.").max(200),
});

export type ProductValues = z.infer<typeof productSchema>;
export type ModelValues = z.infer<typeof modelSchema>;
export type ServiceValues = z.infer<typeof serviceSchema>;
export type CategoryValues = z.infer<typeof categorySchema>;
export type LoginValues = z.infer<typeof loginSchema>;
