import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Disclosure } from "@/components/shared/disclosure";
import { OneOpen } from "@/components/shared/one-open";
import { productPath, ROUTES, servicePath } from "@/config/routes";
import { getCatalog } from "@/lib/catalog";
import { cn, paragraphs } from "@/lib/utils";
import type { Faq } from "@/types/site";

/**
 * Questions that all start closed, one open at a time, on a pale panel. The first paragraph of an answer is
 * the short answer and stands out.
 */
export async function FaqList({ faqs, nameAs }: { faqs: Faq[]; nameAs?: "h2" | "h3" }) {
  const { products, services } = await getCatalog();
  /* A product or service can be hidden, deleted or get a new address. A link to its old page is left out. */
  const itemPages = new Set([
    ...products.map(({ slug }) => productPath(slug)),
    ...services.map(({ slug }) => servicePath(slug)),
  ]);
  const isOnWebsite = (href: string) =>
    itemPages.has(href) ||
    !(href.startsWith(`${ROUTES.products}/`) || href.startsWith(`${ROUTES.services}/`));

  return (
    <OneOpen>
      {faqs.map((item) => (
        <Disclosure
          key={item.id}
          title={item.question}
          titleAs={nameAs}
          name="questions"
          className={cn(
            "relative -mx-(--inset) rounded-card px-(--inset) transition-colors duration-200 [--inset:min(0.75rem,3vw)] open:bg-mist hover:not-open:bg-mist/60 md:[--inset:1.25rem]",
            /* Thin lines between closed rows only: the open panel has its own edge. */
            "before:absolute before:inset-x-(--inset) before:top-0 before:h-px before:bg-line first:before:hidden open:before:hidden [[open]+&]:before:hidden",
          )}
          summaryClassName="min-h-16 md:min-h-18"
          titleClassName="transition-colors duration-150 group-open/row:text-blue group-hover/row:text-blue max-md:text-[min(1.125rem,7vw)] max-md:leading-[1.3]"
        >
          <div className="pb-3 md:pr-12 md:pb-4">
            <div className="max-w-[52ch] space-y-3 text-[1.0625rem] leading-relaxed text-pretty text-ink md:text-lg md:leading-relaxed">
              {paragraphs(item.answer).map((text, place, all) => (
                <p key={text} className={cn(place === 0 && all.length > 1 && "font-semibold text-navy")}>
                  {text}
                </p>
              ))}
            </div>
            {item.linkHref && isOnWebsite(item.linkHref) && (
              <Link
                prefetch
                href={item.linkHref}
                className="text-link mt-1.5 inline-flex min-h-11 items-center gap-2 text-[1.0625rem] font-medium md:text-lg"
              >
                {item.linkLabel}
                <ArrowRight aria-hidden className="size-5 shrink-0" />
              </Link>
            )}
          </div>
        </Disclosure>
      ))}
    </OneOpen>
  );
}
