import { ListTree } from "lucide-react";
import { PostBody } from "@/components/blog/post-body";
import { SharePost } from "@/components/blog/share-post";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { Takeaways } from "@/components/blog/takeaways";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Disclosure } from "@/components/shared/disclosure";
import { FaqList } from "@/components/shared/faq-list";
import { externalProps } from "@/components/shared/social-links";
import { WhatsAppButton } from "@/components/shared/call-buttons";
import { EnquireButton, phoneRow, phoneRowButton, QuoteButton } from "@/components/shared/contact-buttons";
import { absoluteUrl, postPath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { contentsOf, readPost, sourcesOf } from "@/lib/blog/text";
import { cn, fill } from "@/lib/utils";
import type { BlogPost } from "@/types/blog";
import type { CatalogImage } from "@/types/catalog";

interface HelpItem {
  slug: string;
  name: string;
  image?: CatalogImage;
}

interface PostArticleProps {
  post: BlogPost;
  isOpen: (href: string) => boolean;
  /** The first product or service that belongs to the post: "Enquire now" opens the form with it chosen. */
  item?: HelpItem;
  /** Beside the text from 1024: the contents and the ways to ask, which stay while the reader scrolls. */
  contact: React.ReactNode;
}

/**
 * One post from its photo to its questions. The photo and the contents start below the navy header, never on it (the
 * owner did not want the navy ground behind the photo, 31 December 2026). The text column is 760px at most, about
 * 85 letters. The part at the side belongs to the grid, so it ends with the article and never runs over what follows.
 */
export function PostArticle({ post, isOpen, item, contact }: PostArticleProps) {
  const blocks = readPost(post.body);
  const contents = contentsOf(blocks);
  const sources = sourcesOf(blocks);
  const words = pageContent.blog;
  return (
    <div className="page-width grid py-5 md:py-8 lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:gap-x-12 xl:grid-cols-[minmax(0,47.5rem)_21.5rem] xl:justify-between xl:py-10">
      <article className="min-w-0 max-lg:mx-auto max-lg:w-full max-lg:max-w-[47.5rem]">
        {post.image && (
          <CatalogPhoto
            image={{ ...post.image, fit: "cover" }}
            priority
            stage
            sizes="(min-width: 1280px) 760px, (min-width: 1024px) 63vw, (min-width: 832px) 760px, 92vw"
            className="aspect-video rounded-raised"
          />
        )}
        {contents.length > 0 && (
          <Disclosure
            title={words.contents}
            titleAs="h2"
            icon={<ListTree aria-hidden className="size-5 shrink-0 stroke-[1.75] text-blue" />}
            className="mt-4 rounded-raised border border-line px-[min(1rem,4vw)] md:mt-5 md:px-5 lg:hidden"
            titleClassName="text-h3"
            summaryClassName="md:min-h-14"
          >
            <TableOfContents items={contents} className="-mx-3 pb-2.5" />
          </Disclosure>
        )}
        {post.takeaways.length > 0 && <Takeaways points={post.takeaways} />}
        <div className="mt-6 md:mt-8">
          <PostBody blocks={blocks} isOpen={isOpen} />
        </div>
        <div className="mt-8 md:mt-10">
          <SharePost title={post.name} address={post.canonicalUrl ?? absoluteUrl(postPath(post.slug))} />
        </div>
        <Help title={post.name} item={item} />
        {post.faqs.length > 0 && (
          <section aria-labelledby="questions-heading" className="mt-9 md:mt-12">
            <h2 id="questions-heading" className="mb-2 text-post-h2 leading-[1.25] md:mb-3">
              {words.faqs}
            </h2>
            <FaqList
              faqs={post.faqs.map((faq, index) => ({
                ...faq,
                id: `${index}`,
                linkLabel: null,
                linkHref: null,
                sortOrder: index,
                isPublished: true,
              }))}
            />
          </section>
        )}
        {sources.length > 0 && <Sources sources={sources} title={words.sources} />}
      </article>

      <aside className="max-lg:hidden" aria-label={words.contents}>
        <div className="sticky top-28 flex max-h-[calc(100dvh-8.5rem)] flex-col gap-5">
          {contents.length > 0 && (
            <nav
              aria-labelledby="contents-heading"
              className="flex min-h-0 flex-col rounded-raised border border-line bg-white p-3"
            >
              <p id="contents-heading" className="px-3 pt-1 pb-2 text-lg font-semibold text-navy">
                {words.contents}
              </p>
              <TableOfContents
                items={contents}
                isFollowing
                className="min-h-0 [scrollbar-width:thin] overflow-y-auto"
              />
            </nav>
          )}
          <div className="shrink-0">{contact}</div>
        </div>
      </aside>
    </div>
  );
}

/**
 * The end of every article: the official and other websites it links to, so a reader sees where its figures come
 * from. Made from the links in the text, so nobody has to keep a second list.
 */
function Sources({ sources, title }: { sources: ReturnType<typeof sourcesOf>; title: string }) {
  return (
    <section aria-labelledby="sources-heading" className="mt-9 border-t border-line pt-5 md:mt-12 md:pt-6">
      <h2 id="sources-heading" className="text-h3">
        {title}
      </h2>
      <ul className="mt-2.5 space-y-2 text-[0.9375rem] leading-snug md:text-base">
        {sources.map(({ href, text, host }) => (
          <li key={href}>
            <a href={href} {...externalProps} className="text-link">
              {text}
            </a>
            <span className="text-slate">, {host}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * After the text: the next step for someone who has read it, with the thing they read about. From 768 its photo fills
 * the right side of the card; on a phone the photo stands with the related products below.
 */
function Help({ title, item }: { title: string; item?: HelpItem }) {
  const { helpHeading, helpHeadingGeneral, helpText, whatsappMessage } = pageContent.blog;
  return (
    <section
      aria-labelledby="help-heading"
      className={cn(
        "mt-5 overflow-hidden rounded-raised bg-stage md:mt-6",
        item?.image && "md:grid md:grid-cols-[minmax(0,1fr)_34%]",
      )}
    >
      <div className="p-[min(1.125rem,5vw)] md:p-6 xl:p-7">
        <h2 id="help-heading" className="text-title leading-[1.2] text-balance">
          {item ? fill(helpHeading, { name: item.name }) : helpHeadingGeneral}
        </h2>
        <p className="mt-2 max-w-[60ch] leading-normal">{helpText}</p>
        <div className={cn("mt-4 flex gap-3 md:mt-5 md:flex-wrap", phoneRow)}>
          {item ? (
            <EnquireButton item={item.slug} name={item.name} className={phoneRowButton} />
          ) : (
            <QuoteButton className={phoneRowButton} />
          )}
          <WhatsAppButton message={fill(whatsappMessage, { title })} className={phoneRowButton} />
        </div>
      </div>
      {item?.image && (
        <CatalogPhoto
          image={item.image}
          decorative
          stage
          sizes="(min-width: 768px) 260px, 1px"
          className="max-md:hidden"
        />
      )}
    </section>
  );
}
