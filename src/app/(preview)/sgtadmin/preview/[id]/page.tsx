import type { Metadata } from "next";
import { PostView } from "@/components/blog/post-view";
import { ADMIN_NAME, ADMIN_ROUTES } from "@/config/admin";
import { postDateText } from "@/lib/admin/post-words";
import { findPost } from "@/lib/admin/queries";
import { STATE_WORDS } from "@/lib/blog/state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: `Preview | ${ADMIN_NAME}`,
  robots: { index: false, follow: false },
};

/**
 * A post as visitors will see it, also a draft. It stands outside the panel, because the panel has its own sizes and
 * colours. findPost() asks for the login and checks that it is an admin before anything is shown.
 */
export default async function PostPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const found = await findPost((await params).id);
  if (!found)
    return (
      <main className="page-width section-space">
        <h1 className="text-h2">This post no longer exists</h1>
        <a href={ADMIN_ROUTES.blog} className="text-link mt-3 inline-flex min-h-11 items-center">
          Go to the blog posts
        </a>
      </main>
    );
  const { post, state } = found;
  return (
    <>
      <div className="border-b border-line bg-warning-soft">
        <div className="page-width flex flex-wrap items-center gap-x-4 gap-y-1 py-1.5">
          <p className="min-w-0 grow">
            <strong className="font-semibold">Preview.</strong> {STATE_WORDS[state]}.{" "}
            {postDateText(state, post.publishAt)}.
          </p>
          <a
            href={`${ADMIN_ROUTES.blog}/${post.id}`}
            className="text-link inline-flex min-h-11 items-center font-semibold"
          >
            Edit this post
          </a>
        </div>
      </div>
      <main className="bg-white">
        <PostView post={{ ...post, publishAt: post.publishAt ?? new Date().toISOString() }} />
      </main>
    </>
  );
}
