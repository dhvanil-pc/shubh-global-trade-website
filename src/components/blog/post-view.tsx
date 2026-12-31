import { PostArticle } from "@/components/blog/post-article";
import { PostCards } from "@/components/blog/post-cards";
import { PostContact } from "@/components/blog/post-contact";
import { PostFacts } from "@/components/blog/post-facts";
import { PostItems } from "@/components/blog/post-items";
import { CtaBand } from "@/components/shared/cta-band";
import { PageHeader } from "@/components/shared/page-header";
import { postPath, ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getBlog, type LivePost } from "@/lib/blog";
import { changedAt } from "@/lib/blog/dates";
import { relatedItems } from "@/lib/blog/items";
import { relatedPosts } from "@/lib/blog/listing";
import { openPages } from "@/lib/open-pages";
import { getSettings } from "@/lib/site";

/** A whole post, from its header to the closing band. The blog and the preview in the panel show this same part. */
export async function PostView({ post }: { post: LivePost }) {
  const [{ posts, categories }, settings, items] = await Promise.all([
    getBlog(),
    getSettings(),
    relatedItems(post),
  ]);
  const isOpen = await openPages(posts);
  const others = relatedPosts(post, posts);
  const words = pageContent.blog;

  return (
    <>
      <PageHeader
        title={post.name}
        intro={post.shortDescription}
        crumbs={[
          { label: "Blog", href: ROUTES.blog },
          { label: post.name, href: postPath(post.slug) },
        ]}
        isCompact
      >
        <PostFacts
          category={categories.find(({ id }) => id === post.categoryId)?.name}
          author={post.author ?? settings.companyName}
          publishAt={post.publishAt}
          changedAt={changedAt(post)}
          words={post.wordCount}
          hasIcons
          className="mt-3.5 text-sm text-sky md:mt-5 md:text-[0.9375rem]"
          categoryClassName="rounded-control bg-navy-line px-2.5 py-1 font-semibold text-white"
        />
        {/* The navy ground goes on behind the top of the photo and of the contents, see PostArticle. */}
        {post.image && <div aria-hidden className="h-16 md:h-28" />}
      </PageHeader>

      <PostArticle post={post} isOpen={isOpen} item={items[0]} contact={<PostContact title={post.name} />} />

      {items.length > 0 && (
        <section aria-labelledby="items-heading" className="bg-mist">
          <div className="page-width py-8 md:py-10 xl:py-12">
            <h2 id="items-heading" className="mb-4 text-post-h2 leading-[1.25] md:mb-6">
              {words.itemsHeading}
            </h2>
            <PostItems items={items} />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="more-heading">
          <div className="page-width py-8 md:py-10 xl:py-12">
            <h2 id="more-heading" className="mb-4 text-post-h2 leading-[1.25] md:mb-6">
              {words.moreHeading}
            </h2>
            <PostCards posts={others} categories={categories} columns={others.length === 2 ? 2 : 3} />
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
