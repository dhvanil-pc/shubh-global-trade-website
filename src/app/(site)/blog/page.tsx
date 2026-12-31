import Link from "next/link";
import { PostCards } from "@/components/blog/post-cards";
import { AskUs } from "@/components/shared/ask-us";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { postPath, ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getBlog } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo/metadata";
import { listData } from "@/lib/seo/structured-data";

export const generateMetadata = () => pageMetadata(ROUTES.blog);

const CRUMBS = [{ label: "Blog", href: ROUTES.blog }];

/** Every post that is live, the newest first. */
export default async function BlogPage() {
  const { posts } = await getBlog();
  const { h1, intro, listHeading } = pageContent.blog;
  return (
    <>
      {posts.length > 0 && <JsonLd data={listData(posts, postPath)} />}
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} />
      {posts.length > 0 ? (
        <section aria-labelledby="posts-heading" className="bg-mist">
          <div className="page-width py-5 md:py-12 xl:py-16">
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
