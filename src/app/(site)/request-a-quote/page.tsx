import { QuoteForm } from "@/components/forms/quote-form";
import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { FormHelp } from "@/components/forms/form-help";
import { readCapacity } from "@/lib/catalog/quote-capacity";
import { getQuoteOptions } from "@/lib/catalog/quote-options";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSettings } from "@/lib/site";
import { formatPhone } from "@/lib/site/contact";

export const generateMetadata = () => pageMetadata(ROUTES.quote);

interface PageProps {
  searchParams: Promise<{ item?: string | string[]; capacity?: string | string[] }>;
}

export default async function QuotePage({ searchParams }: PageProps) {
  const { item, capacity } = await searchParams;
  const [{ groups, choices }, { phone }] = await Promise.all([getQuoteOptions(), getSettings()]);
  const { h1, intro, helper, afterHeading, afterSteps } = pageContent.quote;
  const choice = typeof item === "string" ? choices[item] : undefined;

  return (
    <div data-hide-contact-bar="">
      <PageHeader title={h1} intro={intro} crumbs={[{ label: h1, href: ROUTES.quote }]} />
      <div className="page-width grid gap-9 pt-11 pb-8 md:gap-14 md:pt-18 md:pb-14 lg:grid-cols-[1.35fr_1fr] xl:gap-24 xl:pt-26 xl:pb-20">
        <QuoteForm
          groups={groups}
          selected={choice?.item ?? ""}
          capacity={readCapacity(capacity)}
          message={choice?.message ?? ""}
          phone={formatPhone(phone)}
          help={<FormHelp />}
        />
        <aside className="space-y-8 md:space-y-10">
          <section aria-labelledby="helper-heading" className="rounded-card bg-stage p-5 md:p-8">
            <h2 id="helper-heading" className="text-h3">
              {helper.heading}
            </h2>
            <p className="mt-3 max-w-[52ch]">{helper.text}</p>
          </section>
          <section aria-labelledby="after-heading">
            <h2 id="after-heading" className="text-h3">
              {afterHeading}
            </h2>
            <ol className="mt-4 max-w-[54ch] list-decimal space-y-3 pl-5 marker:font-semibold marker:text-blue">
              {afterSteps.map((text) => (
                <li key={text} className="pl-2">
                  {text}
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="talk-heading">
            <h2 id="talk-heading" className="text-h3">
              Prefer to talk?
            </h2>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row lg:flex-col 2xl:flex-row">
              <CallButton />
              <WhatsAppButton />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
