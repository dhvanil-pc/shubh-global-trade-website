import Link from "next/link";
import { PostCards } from "@/components/blog/post-cards";
import { AskUs } from "@/components/shared/ask-us";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { postPath, ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getBlog } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog/dates";
import { pageMetadata } from "@/lib/seo/metadata";
import { listData } from "@/lib/seo/structured-data";
import { fill } from "@/lib/utils";

export const generateMetadata = () => pageMetadata(ROUTES.blog);

const CRUMBS = [{ label: "Blog", href: ROUTES.blog }];

/** Every post that is live, the newest first. */
export default async function BlogPage() {
  const { posts } = await getBlog();
  const { h1, intro, listHeading, count, newest } = pageContent.blog;
  return (
    <>
      {posts.length > 0 && <JsonLd data={listData(posts, postPath)} />}
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} isCompact>
        {posts.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-2.5 text-[0.9375rem] text-sky md:mt-2.5 md:text-base">
            {posts.length > 1 && (
              <>
                <span className="font-medium text-white">{fill(count, { count: String(posts.length) })}</span>
                <span aria-hidden>•</span>
              </>
            )}
            <span>
              {newest} <time dateTime={posts[0].publishAt}>{formatPostDate(posts[0].publishAt)}</time>
            </span>
          </p>
        )}
      </PageHeader>
      {posts.length > 0 ? (
        <section aria-labelledby="posts-heading" className="bg-mist">
          <div className="page-width py-5 md:py-8 xl:py-10">
            <h2 id="posts-heading" className="sr-only">
              {listHeading}
            </h2>
            <PostCards posts={posts} hasLead />
          </div>
        </section>
      ) : (
        <NoPosts />
      )}
      <CtaBand />
    </>
  );
}

function NoPosts() {
  const { emptyHeading, empty, emptyLink } = pageContent.blog;
  return (
    <div className="page-width section-space grid items-start gap-x-16 gap-y-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
      <div>
        <h2 className="text-h2">{emptyHeading}</h2>
        <p className="mt-3 max-w-[60ch] text-lede">{empty}</p>
        <Link
          prefetch
          href={ROUTES.faqs}
          className="text-link mt-2 inline-flex min-h-11 items-center text-lede"
        >
          {emptyLink}
        </Link>
      </div>
      <AskUs nameAs="h2" isOnNavy />
    </div>
  );
}
