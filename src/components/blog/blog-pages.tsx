import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { listHref, pageNumbers, type ListQuery } from "@/lib/blog/listing";
import { cn } from "@/lib/utils";

const BUTTON =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-3 font-semibold text-navy transition-colors duration-200";

/** Normal links to the other pages of the list, so Google finds every post. */
export function BlogPages({ pages, query }: { pages: number; query: ListQuery }) {
  const { previous, next, pages: label } = pageContent.blog;
  const href = (page: number) => listHref(ROUTES.blog, { ...query, page });
  const step = (page: number, children: React.ReactNode, rel: "prev" | "next") => (
    <Link prefetch href={href(page)} rel={rel} className={cn(BUTTON, "hover:text-blue")}>
      {children}
    </Link>
  );
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-2 pt-1 md:pt-2">
      {query.page > 1 &&
        step(
          query.page - 1,
          <>
            <ChevronLeft aria-hidden className="size-5" />
            <span className="max-sm:sr-only">{previous}</span>
          </>,
          "prev",
        )}
      <ol className="flex flex-wrap items-center gap-2">
        {pageNumbers(query.page, pages).map((page, index) => (
          <li key={page ?? `gap-${index}`}>
            {page === null ? (
              <span aria-hidden className="px-1 text-slate">
                ...
              </span>
            ) : page === query.page ? (
              <span aria-current="page" className={cn(BUTTON, "figures border-navy bg-navy text-white")}>
                <span className="sr-only">Page </span>
                {page}
              </span>
            ) : (
              <Link prefetch href={href(page)} className={cn(BUTTON, "figures hover:text-blue")}>
                <span className="sr-only">Page </span>
                {page}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {query.page < pages &&
        step(
          query.page + 1,
          <>
            <span className="max-sm:sr-only">{next}</span>
            <ChevronRight aria-hidden className="size-5" />
          </>,
          "next",
        )}
    </nav>
  );
}
