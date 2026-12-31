import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { PostList } from "@/components/admin/lists/post-list";
import { formatWhen } from "@/lib/admin/dates";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { stateAfter } from "@/lib/admin/post-words";
import { listPosts, type PostSummary } from "@/lib/admin/queries";

export const metadata = { title: "Blog" };

const ADDED = {
  live: ({ name }: PostSummary) => `${name} was added and is live.`,
  scheduled: ({ name, publishAt }: PostSummary) =>
    `${name} was added. It goes live ${formatWhen(publishAt!)}.`,
  draft: ({ name }: PostSummary) => `${name} was added as a draft. Only you can see it.`,
};

export default async function AdminBlogPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [posts, search] = await Promise.all([listPosts(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Blog"
        intro="Posts for your website. A draft is only seen by you, and a scheduled post goes live by itself."
        action={{ label: "Add post", href: `${ADMIN_ROUTES.blog}/new` }}
      />
      <PostList
        posts={posts}
        initialNotice={listNotice(search, posts, "blog post", (post) =>
          ADDED[stateAfter(post, post.isPublished)](post),
        )}
      />
    </>
  );
}
