import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogPages } from "@/components/blog/blog-pages";
import { BlogTools } from "@/components/blog/blog-tools";
import { LeadPost, PostCards } from "@/components/blog/post-cards";
import { AskUs } from "@/components/shared/ask-us";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { postPath, ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getBlog, searchPosts } from "@/lib/blog";
import { arrangePosts, readListQuery } from "@/lib/blog/listing";
import { blogMetadata } from "@/lib/seo/metadata";
import { listData } from "@/lib/seo/structured-data";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const query = readListQuery(await searchParams);
  if (!query) notFound();
  return blogMetadata(query);
}

const CRUMBS = [{ label: "Blog", href: ROUTES.blog }];

/** The posts that are live. How they stand depends on how many there are, see arrangePosts(). */
export default async function BlogPage({ searchParams }: PageProps) {
  const query = readListQuery(await searchParams);
  if (!query) notFound();
  const [{ posts, categories }, matches] = await Promise.all([
    getBlog(),
    query.q ? searchPosts(query.q) : null,
  ]);
  const listing = arrangePosts({ posts, categories, query, matches });
  if (!listing) notFound();
  const { lead, cards, columns } = listing;
  const shown = lead ? [lead, ...cards] : cards;
  const { h1, intro, listHeading } = pageContent.blog;

  return (
    <>
      {shown.length > 0 && !listing.isNarrowed && <JsonLd data={listData(shown, postPath)} />}
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} isCompact />
      {posts.length === 0 ? (
        <NoPosts />
      ) : (
        <section aria-labelledby="posts-heading" className="bg-mist">
          <div className="page-width space-y-4 py-5 md:space-y-5 md:py-8 xl:space-y-7 xl:py-10">
            <h2 id="posts-heading" className="sr-only">
              {listHeading}
            </h2>
            {listing.hasTools && <BlogTools listing={listing} query={query} />}
            {lead && <LeadPost post={lead} categories={categories} />}
            {cards.length > 0 && (
              <PostCards posts={cards} categories={categories} columns={columns} isFirstScreen={!lead} />
            )}
            {shown.length === 0 && <NothingFound />}
            {listing.pages > 1 && <BlogPages pages={listing.pages} query={query} />}
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}

function NothingFound() {
  const { noneHeading, none, noneAsk, showAll } = pageContent.blog;
  return (
    <div className="rounded-raised border border-line bg-white p-[min(1.25rem,5vw)] md:p-10">
      <h3 className="text-title">{noneHeading}</h3>
      <p className="mt-2 max-w-[60ch]">{none}</p>
      <p className="mt-1 max-w-[60ch]">{noneAsk}</p>
      <Button asChild variant="outline" className="mt-4">
        <Link prefetch href={ROUTES.blog}>
          {showAll}
        </Link>
      </Button>
    </div>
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
