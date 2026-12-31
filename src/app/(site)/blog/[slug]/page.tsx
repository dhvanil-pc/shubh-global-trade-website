import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostBody } from "@/components/blog/post-body";
import { PostCards } from "@/components/blog/post-cards";
import { AskUs } from "@/components/shared/ask-us";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { postPath, ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getBlog, getPost } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog/dates";
import { readingMinutes } from "@/lib/blog/text";
import { openPages } from "@/lib/open-pages";
import { postMetadata } from "@/lib/seo/metadata";
import { postData } from "@/lib/seo/structured-data";
import { getSettings } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return postMetadata(post);
}

export default async function PostPage({ params }: PageProps) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const [{ posts }, settings] = await Promise.all([getBlog(), getSettings()]);
  const isOpen = await openPages(posts);
  const others = posts.filter(({ id }) => id !== post.id).slice(0, 3);

  return (
    <>
      <JsonLd data={postData(post, settings)} />
      <PageHeader
        title={post.name}
        intro={post.shortDescription}
        crumbs={[
          { label: "Blog", href: ROUTES.blog },
          { label: post.name, href: postPath(post.slug) },
        ]}
      >
        <p className="mt-4 flex flex-wrap gap-x-2.5 text-[0.9375rem] text-sky md:mt-5 md:text-base">
          <span className="font-medium text-white">{settings.companyName}</span>
          <span aria-hidden>•</span>
          <time dateTime={post.publishAt}>{formatPostDate(post.publishAt)}</time>
          <span aria-hidden>•</span>
          <span>{readingMinutes(post.body)} min read</span>
        </p>
      </PageHeader>

      <div className="page-width grid items-start gap-x-16 gap-y-9 py-6 md:py-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] xl:gap-x-20 xl:py-16">
        <article className="max-w-[46rem]">
          {post.image && (
            <CatalogPhoto
              image={{ ...post.image, fit: "cover" }}
              priority
              stage
              sizes="(min-width: 1024px) 46rem, (min-width: 768px) 92vw, 100vw"
              className="mb-6 aspect-[3/2] rounded-card md:mb-8"
            />
          )}
          <PostBody body={post.body} isOpen={isOpen} />
        </article>
        <div className="lg:sticky lg:top-28">
          <AskUs nameAs="h2" isOnNavy />
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more-heading" className="bg-mist">
          <div className="page-width py-8 md:py-12 xl:py-16">
            <h2 id="more-heading" className="mb-4 text-h2 md:mb-7">
              {pageContent.blog.moreHeading}
            </h2>
            <PostCards posts={others} />
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
