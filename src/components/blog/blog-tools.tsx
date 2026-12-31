import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import type { LiveCard } from "@/lib/blog";
import { listHref, type Listing, type ListQuery } from "@/lib/blog/listing";
import { SEARCH_LENGTH } from "@/lib/blog/search-words";
import { cn, fill } from "@/lib/utils";

interface BlogToolsProps {
  listing: Listing<LiveCard>;
  query: ListQuery;
}

/**
 * Search and categories above the list. All of it stands in the address, so a view can be shared, the back button
 * works, and everything works without JavaScript.
 */
export function BlogTools({ listing, query }: BlogToolsProps) {
  const { categories, isNarrowed, found } = listing;
  const words = pageContent.blog;
  const chosen = categories.find(({ slug }) => slug === query.category);
  const choices = [{ slug: "", name: words.allCategories }, ...categories];
  const result = [
    found === 1 ? words.foundOne : fill(words.found, { count: String(found) }),
    query.q && fill(words.foundFor, { q: query.q }),
    chosen && fill(words.foundIn, { category: chosen.name }),
  ].filter(Boolean);
  return (
    <div className="space-y-3 md:space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-start lg:justify-between lg:gap-8">
        <Form action={ROUTES.blog} role="search" className="flex shrink-0 gap-2 lg:w-88">
          {chosen && <input type="hidden" name="category" value={chosen.slug} />}
          <Input
            // The box follows the address, also after "Clear search" and the back button.
            key={query.q}
            type="search"
            name="q"
            aria-label={words.search}
            placeholder={words.search}
            defaultValue={query.q}
            maxLength={SEARCH_LENGTH}
            enterKeyHint="search"
            className="min-w-0 grow bg-white"
          />
          <Button type="submit" className="px-4">
            <Search aria-hidden />
            <span className="max-sm:sr-only">{words.searchButton}</span>
          </Button>
        </Form>
        {categories.length > 0 && (
          <nav aria-label={words.categories}>
            <ul className="flex flex-wrap gap-2">
              {choices.map(({ slug, name }) => (
                <li key={slug}>
                  <Link
                    prefetch
                    scroll={false}
                    href={listHref(ROUTES.blog, { q: query.q, category: slug })}
                    aria-current={slug === query.category ? "true" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-control border border-line bg-white px-3.5 font-semibold text-navy transition-colors duration-200 hover:text-blue max-md:px-2.5 max-md:text-[0.9375rem]",
                      "aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white",
                    )}
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4" aria-live="polite">
        {isNarrowed && (
          <>
            <p className="font-medium text-navy wrap-anywhere">{result.join(" ")}</p>
            <Link prefetch href={ROUTES.blog} className="text-link inline-flex min-h-11 items-center">
              {query.q ? words.clearSearch : words.showAll}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
