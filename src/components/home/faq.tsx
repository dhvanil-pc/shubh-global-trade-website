import Link from "next/link";
import { AskUs } from "@/components/shared/ask-us";
import { FaqList } from "@/components/shared/faq-list";
import { ROUTES } from "@/config/routes";
import { homeContent } from "@/content/home";
import { getSiteContent } from "@/lib/site";

/** The first ones in the order of the admin panel. The rest are on the page with all questions. */
export const HOME_QUESTIONS = 7;

/** Questions on the right, and on the left a way to ask one that is not listed. */
export async function Faq() {
  const { faqs } = await getSiteContent();
  if (faqs.length === 0) return null;
  const { heading, all } = homeContent.faq;
  return (
    <section
      aria-labelledby="faq-heading"
      className="page-width section-space grid gap-x-16 gap-y-5 md:gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-y-8 xl:gap-x-18"
    >
      <div data-reveal="">
        <h2 id="faq-heading" className="text-section leading-[1.05] max-md:leading-[1.12]">
          {heading}
        </h2>
      </div>
      <div data-reveal="" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <FaqList faqs={faqs.slice(0, HOME_QUESTIONS)} />
        {faqs.length > HOME_QUESTIONS && (
          <Link
            prefetch
            href={ROUTES.faqs}
            className="text-link mt-2 inline-flex min-h-11 items-center text-base font-medium max-md:mx-auto max-md:flex max-md:w-fit md:mt-4 md:text-lg"
          >
            {all}
          </Link>
        )}
      </div>
      {/* Beside the questions on wide screens, after them everywhere else.
       * "overflow-anchor" stops the browser from holding on to this block while a question opens. */}
      <div className="[overflow-anchor:none] lg:col-start-1 lg:row-start-2">
        <AskUs />
      </div>
    </section>
  );
}
