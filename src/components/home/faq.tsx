import Link from "next/link";
import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { phoneRow, phoneRowButton } from "@/components/shared/contact-buttons";
import { Disclosure } from "@/components/shared/disclosure";
import { OneOpen } from "@/components/shared/one-open";
import { homeContent } from "@/content/home";
import { getSiteContent } from "@/lib/site";
import { cn, paragraphs } from "@/lib/utils";

/**
 * Questions on the right, and on the left a way to ask one that is not listed. One is open at a time, on a
 * pale panel. The first paragraph of an answer is the short answer and stands out.
 */
export async function Faq() {
  const { faqs } = await getSiteContent();
  if (faqs.length === 0) return null;
  const { heading, prompt } = homeContent.faq;
  return (
    <section
      aria-labelledby="faq-heading"
      className="page-width section-space grid gap-x-16 gap-y-5 md:gap-y-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-y-6 xl:gap-x-24"
    >
      <div data-reveal="">
        <h2 id="faq-heading" className="text-section leading-[1.05]">
          {heading}
        </h2>
      </div>
      <OneOpen data-reveal="" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {faqs.map((item, index) => (
          <Disclosure
            key={item.id}
            title={item.question}
            open={index === 0}
            name="questions"
            className={cn(
              "relative -mx-(--inset) rounded-card px-(--inset) transition-colors duration-200 [--inset:min(0.75rem,3vw)] open:bg-mist hover:not-open:bg-mist/60 md:[--inset:1.25rem]",
              /* Thin lines between closed rows only: the open panel has its own edge. */
              "before:absolute before:inset-x-(--inset) before:top-0 before:h-px before:bg-line first:before:hidden open:before:hidden [[open]+&]:before:hidden",
            )}
            summaryClassName="min-h-15 md:min-h-16"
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
              {item.linkHref && (
                <Link
                  prefetch
                  href={item.linkHref}
                  className="text-link mt-1.5 inline-flex min-h-11 items-center text-[1.0625rem] md:text-lg"
                >
                  {item.linkLabel}
                </Link>
              )}
            </div>
          </Disclosure>
        ))}
      </OneOpen>
      {/* Beside the questions on wide screens, after them everywhere else.
       * "overflow-anchor" stops the browser from holding on to this block while a question opens. */}
      <div className="[overflow-anchor:none] lg:col-start-1 lg:row-start-2">
        <p className="text-body-lg text-ink">{prompt}</p>
        <div className={cn("mt-5 flex flex-col gap-3 max-md:mt-3 sm:flex-row sm:flex-wrap", phoneRow)}>
          <CallButton isShort="phone" className={phoneRowButton} />
          <WhatsAppButton className={phoneRowButton} />
        </div>
      </div>
    </section>
  );
}
