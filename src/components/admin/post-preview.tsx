"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Empty, LivePreview } from "@/components/admin/live-preview";
import { PostBody } from "@/components/blog/post-body";
import { PostFacts } from "@/components/blog/post-facts";
import { Takeaways } from "@/components/blog/takeaways";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { postState, STATE_WORDS } from "@/lib/blog/state";
import { countWords, readPost } from "@/lib/blog/text";
import { cn } from "@/lib/utils";
import type { PostValues } from "@/schemas/blog";
import type { BlogCategory } from "@/types/blog";

interface PostPreviewProps {
  isNew: boolean;
  categories: BlogCategory[];
}

/** The start of the article as a visitor reads it, on a phone or, made smaller, on a computer. */
export function PostPreview({ isNew, categories }: PostPreviewProps) {
  const { control } = useFormContext<PostValues>();
  const [name, summary, body, image, isPublished, publishAt, categoryId, takeaways] = useWatch({
    control,
    name: [
      "name",
      "shortDescription",
      "body",
      "image",
      "isPublished",
      "publishAt",
      "categoryId",
      "takeaways",
    ],
  });
  // The date of a scheduled post is only compared when something changes, which is enough for a word.
  const [openedAt] = useState(() => Date.now());
  const state = postState({ isPublished, publishAt }, openedAt);
  return (
    <LivePreview
      hint="The start of the article. After saving, press Preview or View page at the top to see all of it."
      isNew={isNew}
      isPublished={state === "live"}
      stateWords={STATE_WORDS[state]}
      hasSizes
    >
      {(size) => {
        const isPhone = size === "phone";
        return (
          <div className="overflow-hidden rounded-card border border-line">
            <div
              inert
              className={cn(
                "wrap-anywhere",
                isPhone
                  ? "mx-auto max-w-96 [--size-article:1.5rem] [--size-h3:1.0625rem] [--size-lede:1rem] [--size-post-h2:1.3125rem] [--size-post:1rem]"
                  : "w-[60rem] [zoom:0.4]",
              )}
            >
              <div
                className={cn(
                  "on-navy bg-navy text-white",
                  isPhone ? "p-4" : "p-10",
                  image && (isPhone ? "pb-20" : "pb-36"),
                )}
              >
                <p className="text-article leading-[1.15] font-[650] [font-stretch:95%]">
                  {name || "Your title"}
                </p>
                <p className="mt-2 text-lede leading-normal text-sky">{summary || "Your summary"}</p>
                <PostFacts
                  category={categories.find(({ id }) => id === categoryId)?.name}
                  publishAt={publishAt || new Date(openedAt).toISOString()}
                  words={countWords(body)}
                  hasIcons
                  className="mt-3.5 text-sm text-sky"
                  categoryClassName="rounded-control bg-navy-line px-2.5 py-1 font-semibold text-white"
                />
              </div>
              <div
                className={cn(
                  "relative overflow-hidden",
                  isPhone ? "max-h-[36rem] p-4" : "max-h-[87rem] p-10",
                  // As on the website, the photo starts on the navy ground.
                  image && (isPhone ? "-mt-16 pt-0" : "-mt-28 pt-0"),
                )}
              >
                {image && (
                  <CatalogPhoto
                    image={{ ...image, fit: "cover" }}
                    decorative
                    stage
                    sizes="384px"
                    className="aspect-video rounded-raised"
                  />
                )}
                {takeaways.length > 0 && <Takeaways points={takeaways} />}
                <div className="mt-5">
                  {body.trim() ? (
                    <PostBody blocks={readPost(body)} isPreview />
                  ) : (
                    <Empty>Your text shows here.</Empty>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </LivePreview>
  );
}
