import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { QuoteButton } from "@/components/shared/contact-buttons";
import { pageContent } from "@/content/pages";
import { fill } from "@/lib/utils";

/** Beside a post: three ways to ask, and nothing else. The opening hours stand in the footer of every page. */
export function PostContact({ title }: { title: string }) {
  const { contactHeading, contactText, whatsappMessage } = pageContent.blog;
  return (
    <section
      aria-labelledby="contact-heading"
      className="on-navy rounded-raised bg-navy-services p-4 text-white"
    >
      <h2 id="contact-heading" className="text-lg leading-snug">
        {contactHeading}
      </h2>
      <p className="mt-1 text-[0.9375rem] leading-snug text-sky">{contactText}</p>
      {/* From 1024 to 1279 the column is narrow, and the longer words get more of it. */}
      <div className="mt-3.5 grid grid-cols-2 gap-2 lg:max-xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <CallButton isShort variant="outline-inverse" size="header" className="px-2" />
        <WhatsAppButton
          variant="outline-inverse"
          size="header"
          message={fill(whatsappMessage, { title })}
          className="px-2 text-[0.9375rem] lg:max-xl:gap-1.5 lg:max-xl:px-1"
        />
        <QuoteButton variant="inverse" size="header" className="col-span-2" />
      </div>
    </section>
  );
}
