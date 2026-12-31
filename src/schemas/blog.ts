import { z } from "zod";
import { slug } from "@/schemas/catalog";
import { sizedPicture, text } from "@/schemas/site";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Too long. Use ${max.toLocaleString("en-IN")} letters or fewer.`);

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
  })
  .superRefine((post, context) => {
    if (!post.isPublished) return;
    const missing = (path: "shortDescription" | "body" | "image", message: string) =>
      context.addIssue({ code: "custom", path: [path], message });
    if (!post.shortDescription) missing("shortDescription", "Enter a summary, or save it as a draft.");
    if (!post.body) missing("body", "Write the text, or save it as a draft.");
    if (!post.image) missing("image", "Add a photo, or save it as a draft.");
  });

export type PostValues = z.infer<typeof postSchema>;
