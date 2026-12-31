import Link from "next/link";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { postPath } from "@/config/routes";
import type { LivePost } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog/dates";
import { cn } from "@/lib/utils";

interface PostCardsProps {
  posts: LivePost[];
  /** The newest post stands large above the others. */
  hasLead?: boolean;
  nameAs?: "h2" | "h3";
}

/**
 * White cards on a pale ground. On phones a small picture stands beside the title, because here the list matters more
 * than the photos; from 768 the photo is above it.
 */
export function PostCards({ posts, hasLead, nameAs = "h3" }: PostCardsProps) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 md:gap-4.5 lg:grid-cols-3 xl:gap-7">
      {posts.map((post, index) => (
        <PostCard key={post.id} post={post} isLead={hasLead && index === 0} nameAs={nameAs} />
      ))}
    </ul>
  );
}

interface PostCardProps {
  post: LivePost;
  isLead?: boolean;
  nameAs: "h2" | "h3";
}

function PostCard({ post, isLead, nameAs: Name }: PostCardProps) {
  return (
    <li data-reveal={isLead ? undefined : ""} className={cn("grid", isLead && "md:col-span-full")}>
      <article
        className={cn(
          "group card-line grid overflow-hidden rounded-raised bg-white",
          isLead
            ? "md:grid-cols-2 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"
            : "max-md:grid-cols-[min(7rem,30vw)_minmax(0,1fr)] md:grid-rows-[auto_1fr]",
        )}
      >
        {post.image && (
          <CatalogPhoto
            image={{ ...post.image, fit: "cover" }}
            decorative
            stage
            priority={isLead}
            sizes={
              isLead
                ? "(min-width: 1280px) 700px, (min-width: 768px) 50vw, 92vw"
                : "(min-width: 1280px) 410px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 112px"
            }
            className={cn(
              "photo-zoom",
              isLead ? "aspect-[3/2] md:h-full" : "max-md:min-h-28 md:aspect-[3/2]",
            )}
          />
        )}
        <div
          className={cn(
            "flex min-w-0 flex-col",
            isLead
              ? "p-[min(1.25rem,5.2vw)] md:justify-center md:p-7 xl:p-10"
              : "p-3.5 max-md:justify-center md:p-5",
          )}
        >
          <p className="order-first text-sm text-slate md:text-[0.9375rem]">
            <time dateTime={post.publishAt}>{formatPostDate(post.publishAt)}</time>
          </p>
          <Name
            className={cn("mt-1 md:mt-1.5", isLead ? "text-title" : "text-h3 leading-[1.3] md:text-card")}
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
