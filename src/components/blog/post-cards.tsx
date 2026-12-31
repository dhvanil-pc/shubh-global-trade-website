import Link from "next/link";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { postPath } from "@/config/routes";
import type { LivePost } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog/dates";
import { cn } from "@/lib/utils";

interface PostCardsProps {
  posts: LivePost[];
  /**
   * The list of the blog page: its first cards are on the first screen, and on a phone the newest post stands large
   * above the others.
   */
  hasLead?: boolean;
  nameAs?: "h2" | "h3";
}

/**
 * White cards of one size on a pale ground, two in a row on a tablet and three on a computer, also when there is only
 * one. On phones a small picture stands beside the title, because here the list matters more than the photos.
 */
export function PostCards({ posts, hasLead, nameAs = "h3" }: PostCardsProps) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 md:gap-4.5 lg:grid-cols-3 xl:gap-7">
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          isLead={hasLead && index === 0}
          isFirstScreen={hasLead && index < 3}
          nameAs={nameAs}
        />
      ))}
    </ul>
  );
}

interface PostCardProps {
  post: LivePost;
  isLead?: boolean;
  isFirstScreen?: boolean;
  nameAs: "h2" | "h3";
}

function PostCard({ post, isLead, isFirstScreen, nameAs: Name }: PostCardProps) {
  return (
    <li data-reveal={isFirstScreen ? undefined : ""} className="grid">
      <article
        className={cn(
          "group card-line grid overflow-hidden rounded-raised bg-white md:grid-rows-[auto_1fr]",
          !isLead && "max-md:grid-cols-[min(7rem,30vw)_minmax(0,1fr)]",
        )}
      >
        {post.image && (
          <CatalogPhoto
            image={{ ...post.image, fit: "cover" }}
            decorative
            stage
            priority={isLead}
            sizes={`(min-width: 1280px) 410px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, ${isLead ? "92vw" : "112px"}`}
            className={cn("photo-zoom", isLead ? "aspect-[3/2]" : "max-md:min-h-28 md:aspect-[3/2]")}
          />
        )}
        <div
          className={cn(
            "flex min-w-0 flex-col md:p-5",
            isLead ? "p-[min(1.25rem,5.2vw)]" : "p-3.5 max-md:justify-center",
          )}
        >
          <p className="order-first text-sm text-slate md:text-[0.9375rem]">
            <time dateTime={post.publishAt}>{formatPostDate(post.publishAt)}</time>
          </p>
          <Name
            className={cn("mt-1 md:mt-1.5 md:text-card", isLead ? "text-title" : "text-h3 leading-[1.3]")}
          >
            <Link
              prefetch
              href={postPath(post.slug)}
              className="outline-offset-0! transition-colors duration-150 group-hover:text-blue after:absolute after:inset-0"
            >
              {post.name}
            </Link>
          </Name>
          <p className={cn("mt-2 leading-normal text-ink", !isLead && "max-md:hidden")}>
            {post.shortDescription}
          </p>
        </div>
      </article>
    </li>
  );
}
