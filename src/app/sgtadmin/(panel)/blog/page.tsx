import { Plus, Tags } from "lucide-react";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminLink } from "@/components/admin/admin-link";
import { PostList } from "@/components/admin/lists/post-list";
import { Button } from "@/components/ui/button";
import { formatWhen } from "@/lib/admin/dates";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { stateAfter } from "@/lib/admin/post-words";
import { listBlogCategories, listPosts, type PostSummary } from "@/lib/admin/queries";

export const metadata = { title: "Blog" };

const ADDED = {
  live: ({ name }: PostSummary) => `${name} was added and is live.`,
  scheduled: ({ name, publishAt }: PostSummary) =>
    `${name} was added. It goes live ${formatWhen(publishAt!)}.`,
  draft: ({ name }: PostSummary) => `${name} was added as a draft. Only you can see it.`,
};

export default async function AdminBlogPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [posts, categories, search] = await Promise.all([listPosts(), listBlogCategories(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Blog"
        intro="Posts for your website. A draft is only seen by you, and a scheduled post goes live by itself."
      >
        <div className="flex flex-wrap gap-2.5 max-sm:w-full">
          <Button asChild variant="outline" className="px-4 max-sm:grow">
            <AdminLink href={ADMIN_ROUTES.blogCategories}>
              <Tags aria-hidden />
              Categories
            </AdminLink>
          </Button>
          <Button asChild className="px-5 max-sm:grow">
            <AdminLink href={`${ADMIN_ROUTES.blog}/new`}>
              <Plus aria-hidden />
              Add post
            </AdminLink>
          </Button>
        </div>
      </AdminHeading>
      <PostList
        posts={posts}
        categories={categories}
        initialNotice={listNotice(search, posts, "blog post", (post) =>
          ADDED[stateAfter(post, post.isPublished)](post),
        )}
      />
    </>
  );
}
