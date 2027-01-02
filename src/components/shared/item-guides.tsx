import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { postPath } from "@/config/routes";
import { productContent } from "@/content/product-page";

interface ItemGuidesProps {
  posts: { slug: string; name: string }[];
}

/** Beside the questions of a product or service: the live posts that are about it, as a ruled list of links. */
export function ItemGuides({ posts }: ItemGuidesProps) {
  if (posts.length === 0) return null;
  return (
    <nav aria-labelledby="guides-heading" className="border-t-2 border-navy pt-4 md:pt-5">
      <h3 id="guides-heading" className="text-title">
        {productContent.guides}
      </h3>
      <ul className="mt-3 divide-y divide-line border-b border-line">
        {posts.map(({ slug, name }) => (
          <li key={slug}>
            <Link prefetch href={postPath(slug)} className="group flex min-h-11 items-start gap-3 py-3">
              <span className="min-w-0 grow leading-snug font-semibold text-navy transition-colors duration-150 group-hover:text-blue">
                {name}
              </span>
              <ArrowRight aria-hidden className="mt-0.5 size-5 shrink-0 text-blue" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
