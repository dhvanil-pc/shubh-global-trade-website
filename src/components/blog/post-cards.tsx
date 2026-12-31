import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PostFacts } from "@/components/blog/post-facts";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { postPath } from "@/config/routes";
import { labels } from "@/content/labels";
import type { LiveCard } from "@/lib/blog";
import { cn } from "@/lib/utils";
import type { BlogCategory } from "@/types/blog";

interface CardsProps {
  posts: LiveCard[];
  categories: BlogCategory[];
  nameAs?: "h2" | "h3";
}

interface PostCardsProps extends CardsProps {
  /** Three from 1024, or two where three would leave a hole. */
  columns?: 2 | 3;
  /** The first row is on the first screen: its photos load at once. */
  isFirstScreen?: boolean;
}

/** White cards of one size, with the photo at the top and "Read article" at the foot on one line. */
export function PostCards({ posts, categories, nameAs, columns = 3, isFirstScreen }: PostCardsProps) {
  return (
    <ul className={cn("grid gap-4 md:grid-cols-2 md:gap-5 xl:gap-7", columns === 3 && "lg:grid-cols-3")}>
      {posts.map((post, index) => (
        <li key={post.id} data-reveal={isFirstScreen && index < 3 ? undefined : ""} className="grid">
          <article className={cn(CARD, "flex flex-col")}>
            <Photo
              post={post}
              priority={isFirstScreen && index === 0}
              sizes={`${columns === 3 ? "(min-width: 1280px) 410px, (min-width: 1024px) 31vw" : "(min-width: 1280px) 630px"}, (min-width: 768px) 46vw, 92vw`}
              className="aspect-video"
            />
            <div className="flex grow flex-col px-[min(1rem,4.5vw)] pt-3.5 pb-1.5 md:px-5 md:pt-4.5 md:pb-2.5">
              <Words post={post} categories={categories} nameAs={nameAs} />
              <ReadMore />
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

/** One post over the whole width: photo at the left and words at the right from 768, below each other on a phone. */
export function LeadPost({ post, categories, nameAs }: { post: LiveCard } & Omit<CardsProps, "posts">) {
  return (
    <article className={cn(CARD, "grid md:grid-cols-2 md:items-stretch")}>
      <Photo
        post={post}
        priority
        sizes="(min-width: 1376px) 640px, (min-width: 768px) 48vw, 92vw"
        // "w-full" keeps it to its half when long words make the card higher than 16:9.
        className="aspect-video w-full md:aspect-auto md:min-h-72 lg:aspect-video lg:min-h-0"
      />
      <div className="flex flex-col justify-center px-[min(1rem,4.5vw)] pt-3.5 pb-4.5 md:p-6 lg:p-8 xl:p-11">
        <Words post={post} categories={categories} nameAs={nameAs} isLarge />
        <span className="mt-4 inline-flex min-h-(--button-height) items-center gap-2 self-start rounded-control bg-blue px-5 font-semibold text-white transition-colors duration-200 group-hover:bg-navy md:mt-6">
          {labels.actions.read}
          <ArrowRight aria-hidden className="size-5 stroke-[1.75]" />
        </span>
      </div>
    </article>
  );
}

const CARD =
  "group relative overflow-hidden rounded-raised border border-line bg-white shadow-card transition-shadow duration-250 hover:shadow-card-up";

interface PhotoProps {
  post: LiveCard;
  sizes: string;
  priority?: boolean;
  className: string;
}

const Photo = ({ post, ...props }: PhotoProps) => (
  <CatalogPhoto
    image={post.image ? { ...post.image, fit: "cover" } : undefined}
    decorative
    stage
    {...props}
    className={cn(
      "[&_img]:duration-250 [&_img]:ease-(--ease-flow) motion-safe:[&_img]:transition-[scale] motion-safe:group-hover:[&_img]:scale-103",
      props.className,
    )}
  />
);

interface WordsProps {
  post: LiveCard;
  categories: BlogCategory[];
  nameAs?: "h2" | "h3";
  isLarge?: boolean;
}

function Words({ post, categories, nameAs: Name = "h3", isLarge }: WordsProps) {
  const category = categories.find(({ id }) => id === post.categoryId);
  return (
    <>
      <PostFacts
        category={category?.name}
        publishAt={post.publishAt}
        words={post.wordCount}
        className="text-sm text-slate md:text-[0.9375rem]"
        categoryClassName="font-semibold text-blue"
      />
      <Name
        className={cn(
          "mt-1.5",
          isLarge ? "text-title leading-[1.2] md:text-post-h2 xl:text-h2" : "text-card leading-[1.25]",
        )}
      >
        {/* The link covers the whole card, so the photo and "Read article" lead to the post too. */}
        <Link
          prefetch
          href={postPath(post.slug)}
          className="outline-offset-0! transition-colors duration-200 group-hover:text-blue after:absolute after:inset-0"
        >
          {post.name}
        </Link>
      </Name>
      <p className={cn("mt-2 leading-normal text-ink", isLarge ? "md:mt-3 md:text-lede" : "line-clamp-3")}>
        {post.shortDescription}
      </p>
    </>
  );
}

/** Only shows that there is more: the name of the post is the link, so nothing is read out twice. */
const ReadMore = () => (
  <span
    aria-hidden
    className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-1 font-semibold text-blue transition-colors duration-200 group-hover:text-navy"
  >
    {labels.actions.read}
    <ArrowRight className="size-4.5 stroke-2 duration-200 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
  </span>
);
