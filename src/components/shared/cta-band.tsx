import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { CallButton } from "@/components/shared/call-buttons";
import { EnquireButton, QuoteButton } from "@/components/shared/contact-buttons";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { whatsappHref } from "@/lib/site/contact";
import { fill } from "@/lib/utils";

interface CtaBandProps {
  /** On a product or service page, so the form opens with it chosen. */
  item?: { slug: string; name: string };
  /** Words of the page's own, instead of the usual ones. */
  words?: { heading: string; text: string };
}

/** The last thing on a page: one question and the ways to answer it. */
export async function CtaBand({ item, words }: CtaBandProps) {
  const { whatsappNumber, whatsappMessage } = await getSettings();
  const { itemHeading, itemText, whatsapp, whatsappItem } = homeContent.cta;
  const { heading, text } = words ?? homeContent.cta;
  return (
    <section aria-labelledby="cta-heading" className="on-navy bg-navy text-white">
      <div className="page-width grid gap-x-14 gap-y-5 py-10 md:gap-y-8 md:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center xl:py-20">
        <div data-reveal="">
          <h2
            id="cta-heading"
            className="max-w-[20ch] text-section leading-[1.05] max-md:leading-[1.12] lg:max-w-[22ch]"
          >
            {item ? fill(itemHeading, { name: item.name }) : heading}
          </h2>
          <p className="mt-2.5 max-w-[46ch] md:mt-3.5 text-body-lg leading-normal text-white">
            {item ? itemText : text}
          </p>
        </div>
        <div data-reveal="" className="flex flex-col gap-3 sm:grid sm:grid-cols-[auto_auto] sm:justify-start">
          {item ? (
            <EnquireButton
              size="xl"
              variant="inverse"
              item={item.slug}
              name={item.name}
              className="sm:min-w-50"
            />
          ) : (
            <QuoteButton size="xl" variant="inverse" className="sm:min-w-50" />
          )}
          <CallButton size="xl" variant="outline-inverse" />
          <a
            href={whatsappHref(
              whatsappNumber,
              item ? fill(whatsappItem, { name: item.name }) : whatsappMessage,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link inline-flex min-h-11 items-center sm:col-span-2 sm:justify-self-start gap-2.5 max-sm:justify-center"
          >
            <WhatsAppIcon aria-hidden className="size-5 shrink-0" />
            {whatsapp}
          </a>
        </div>
      </div>
    </section>
  );
}
