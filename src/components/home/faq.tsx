import Link from "next/link";
import { CallButton, phoneRow, phoneRowButton, WhatsAppButton } from "@/components/shared/contact-buttons";
import { Disclosure } from "@/components/shared/disclosure";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";

/** Questions on the right, and on the left a way to ask one that is not listed. */
export function Faq() {
  const { heading, prompt, items } = homeContent.faq;
  return (
    <section
      aria-labelledby="faq-heading"
      className="page-width section-space grid gap-x-16 gap-y-5 md:gap-y-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-y-6 xl:gap-x-24"
    >
      <div>
        <h2 id="faq-heading" className="text-section leading-[1.05]">
          {heading}
        </h2>
      </div>
      <div className="border-t border-line lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {items.map((item, index) => (
          <Disclosure
            key={item.question}
            title={item.question}
            open={index === 0}
            className="border-b border-line"
            summaryClassName="max-md:min-h-15"
            titleClassName="max-md:text-[min(1.125rem,7vw)] max-md:leading-[1.3] max-md:group-open/row:text-blue"
          >
            <div className="pt-1.5 pb-5 max-md:pt-0 max-md:pb-3 md:pr-12">
              <p className="max-w-[52ch] text-ink max-md:text-[1.0625rem]">{item.answer}</p>
              <Link href={item.link.href} className="text-link mt-1.5 inline-flex min-h-11 items-center">
                {item.link.label}
              </Link>
            </div>
          </Disclosure>
        ))}
      </div>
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
