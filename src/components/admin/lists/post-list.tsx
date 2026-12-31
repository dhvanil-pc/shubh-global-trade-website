"use client";

import { ListFrame, type ListTab } from "@/components/admin/lists/list-frame";
import { ItemRow, RowList, Thumbnail } from "@/components/admin/lists/list-row";
import type { NoticeContent } from "@/components/admin/notice";
import { ADMIN_ROUTES } from "@/config/admin";
import { postPath } from "@/config/routes";
import { formatWhen } from "@/lib/admin/dates";
import type { PostSummary } from "@/lib/admin/queries";
import { postDateText, stateAfter } from "@/lib/admin/post-words";
import { STATE_WORDS } from "@/lib/blog/state";
import type { BlogCategory } from "@/types/blog";

const NO_CATEGORY = "none";

const stateOf = (post: PostSummary) => stateAfter(post, post.isPublished);

const TABS: ListTab<PostSummary>[] = [
  { key: "all", label: "All", is: "here", has: () => true },
  { key: "live", label: "Live", is: "live", has: (post) => stateOf(post) === "live" },
  { key: "scheduled", label: "Scheduled", is: "scheduled", has: (post) => stateOf(post) === "scheduled" },
  { key: "draft", label: "Drafts", is: "a draft", has: (post) => stateOf(post) === "draft" },
];

const SORTS = [
  { value: "date", label: "Latest date first" },
  { value: "name", label: "Title, A to Z" },
];

const CHANGED = {
  live: (post: PostSummary) => `${post.name} is live now.`,
  scheduled: (post: PostSummary) => `${post.name} goes live ${formatWhen(post.publishAt!)}.`,
  draft: (post: PostSummary) => `${post.name} is a draft now. Visitors cannot see it.`,
};

/** Blog posts with their dates. The switch turns a draft on: it is live at once, or on its date. */
export function PostList({
  posts,
  categories,
  initialNotice,
}: {
  posts: PostSummary[];
  categories: BlogCategory[];
  initialNotice: NoticeContent | null;
}) {
  const nameOf = (post: PostSummary) => categories.find(({ id }) => id === post.categoryId)?.name;
  return (
    <ListFrame
      table="blog_posts"
      noun="blog post"
      items={posts}
      addHref={`${ADMIN_ROUTES.blog}/new`}
      initialNotice={initialNotice}
      searchIn={(post) => `${post.name} ${post.shortDescription}`}
      group={{
        param: "category",
        label: "Category",
        all: "All categories",
        options: [
          ...categories.map(({ id, name }) => ({ value: id, label: name })),
          { value: NO_CATEGORY, label: "Without a category" },
        ],
        of: (post) => (nameOf(post) ? post.categoryId! : NO_CATEGORY),
      }}
      tabs={TABS}
      sorts={SORTS}
      changeText={(post, isPublished) => CHANGED[stateAfter(post, isPublished)](post)}
    >
      {(shown, { change }) => (
        <RowList>
          {shown.map((post) => {
            const state = stateOf(post);
            return (
              <ItemRow
                key={post.id}
                name={post.name}
                editHref={`${ADMIN_ROUTES.blog}/${post.id}`}
                publicHref={state === "live" ? postPath(post.slug) : undefined}
                thumbnail={<Thumbnail image={post.image} className="sm:h-16 sm:w-24" />}
                isPublished={post.isPublished}
                stateWords={STATE_WORDS[state]}
                onChange={(isPublished) => change(post, isPublished)}
                detail={
                  <p className="mt-0.5 leading-snug text-slate">
                    {[postDateText(state, post.publishAt), nameOf(post)].filter(Boolean).join(" | ")}
                    {post.isFeatured && (
                      <span className="ml-2 inline-block rounded-full bg-blue-soft px-2 text-sm font-semibold text-blue">
                        Featured
                      </span>
                    )}
                  </p>
                }
              />
            );
          })}
        </RowList>
      )}
    </ListFrame>
  );
}
