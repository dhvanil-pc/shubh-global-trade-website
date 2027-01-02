import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BLOCK } from "@/components/catalog/detail-layout";
import { productPath } from "@/config/routes";
import { pageContent } from "@/content/pages";
import type { Product } from "@/types/catalog";

type Sign = (typeof pageContent.products.signs.items)[number];

/** The signs whose product is on the website: what is hidden in the panel is left out here too. */
export function shownSigns(products: Pick<Product, "slug">[]): Sign[] {
  const shown = new Set(products.map(({ slug }) => slug));
  return pageContent.products.signs.items.filter(({ slug }) => shown.has(slug));
}

/** At the foot of the Products page: what a visitor sees at home or at work, each with the product that usually helps. Built like the jobs of a city page. */
export function SignLinks({ signs }: { signs: Sign[] }) {
  const { heading, intro } = pageContent.products.signs;
  if (signs.length === 0) return null;

  return (
    <section data-reveal="" aria-labelledby="signs-heading" className="bg-mist">
      <div className={BLOCK}>
        <h2 id="signs-heading" className="text-h2">
          {heading}
        </h2>
        <p className="mt-2 max-w-[60ch] text-lede">{intro}</p>
        <ul className="mt-5 grid gap-x-10 border-t-2 border-navy sm:grid-cols-2 md:mt-7">
          {signs.map(({ title, text, slug }) => (
            <li key={slug} className="border-b border-line">
              <Link prefetch href={productPath(slug)} className="group flex h-full gap-4 py-4 md:py-5">
                <span className="min-w-0 grow">
                  <span className="block text-h3 leading-snug font-semibold text-navy transition-colors duration-150 group-hover:text-blue">
                    {title}
                  </span>
                  <span className="mt-1 block max-w-[48ch] leading-normal text-ink">{text}</span>
                </span>
                <ArrowRight aria-hidden className="mt-1 size-5 shrink-0 text-blue" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
