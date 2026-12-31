import { z } from "zod";
import { questionRows, slug } from "@/schemas/catalog";
import { optional, SEO_TEXT_MAX, SEO_TITLE_MAX, sharePicture, sizedPicture, text } from "@/schemas/site";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Too long. Use ${max.toLocaleString("en-IN")} letters or fewer.`);

const TAKEAWAYS = "Write 3 to 5 points, one on each line, or leave it empty.";

/** The address of the original of an article that was published elsewhere first. */
const originalAddress = z
  .string()
  .trim()
  .max(300, "Too long. Use 300 letters or fewer.")
  .nullable()
  .transform((value) => value || null)
  .refine(
    (value) => value === null || (value.startsWith("https://") && URL.canParse(value)),
    "Paste a whole address that starts with https://.",
  );

const chosen = (max: number, noun: string) => z.array(z.guid()).max(max, `Choose ${max} ${noun} or fewer.`);

/**
 * Rules for a blog post, shared by browser and server. A draft only needs a title and an address, so it can be saved
 * half written. Before it goes live it must be complete; the table in the database asks for the same.
 */
export const postSchema = z
  .object({
    name: text(120, "Enter a title."),
    slug,
    shortDescription: optionalText(300),
    body: optionalText(20_000),
    image: sizedPicture(text(200, "Describe the photo in a few words.")).nullable(),
    isPublished: z.boolean(),
    /** Empty: from the moment it is saved. */
    publishAt: z.iso.datetime({ offset: true, message: "Choose a date and a time." }).nullable(),
    categoryId: z.guid().nullable(),
    author: optional(80),
    takeaways: z
      .array(z.string().trim().min(1).max(200, "Too long. Use 200 letters or fewer in one line."))
      .max(5, TAKEAWAYS),
    faqs: questionRows,
    relatedProductIds: chosen(6, "products"),
    relatedServiceIds: chosen(6, "services"),
    relatedPostIds: chosen(3, "articles"),
    seoTitle: optional(SEO_TITLE_MAX),
    seoDescription: optional(SEO_TEXT_MAX),
    shareImage: sharePicture,
    canonicalUrl: originalAddress,
    isFeatured: z.boolean(),
  })
  .superRefine((post, context) => {
    if (!post.isPublished) return;
    const missing = (path: "shortDescription" | "body" | "image" | "takeaways", message: string) =>
      context.addIssue({ code: "custom", path: [path], message });
    if (!post.shortDescription) missing("shortDescription", "Enter a summary, or save it as a draft.");
    if (!post.body) missing("body", "Write the text, or save it as a draft.");
    if (!post.image) missing("image", "Add a photo, or save it as a draft.");
    if (post.takeaways.length === 1 || post.takeaways.length === 2) missing("takeaways", TAKEAWAYS);
  });

export const blogCategorySchema = z.object({
  name: text(60, "Enter a name."),
  slug,
  description: optionalText(300),
  sortOrder: z.number().int().min(0).max(9999),
});

export type PostValues = z.infer<typeof postSchema>;
