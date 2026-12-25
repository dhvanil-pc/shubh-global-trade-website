import { QuoteForm } from "@/components/forms/quote-form";
import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { FormHelp } from "@/components/forms/form-help";
import { getCatalog } from "@/lib/catalog";
import { formatLph } from "@/lib/catalog/capacity";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSettings } from "@/lib/site";
import { formatPhone } from "@/lib/site/contact";

export const generateMetadata = () => pageMetadata(ROUTES.quote);

interface PageProps {
  searchParams: Promise<{ item?: string | string[]; capacity?: string | string[] }>;
}

/** Only a plain number from our own capacity scale is accepted from the address. */
function readCapacity(value: string | string[] | undefined): string {
  const lph = typeof value === "string" && /^\d{1,6}$/.test(value) ? Number(value) : 0;
  return lph > 0 ? `${formatLph(lph)} LPH` : "";
}

export default async function QuotePage({ searchParams }: PageProps) {
  const { item, capacity } = await searchParams;
  const [{ products, services }, { phone }] = await Promise.all([getCatalog(), getSettings()]);
  const { h1, intro, helper, afterHeading, afterSteps } = pageContent.quote;
  const groups = [
    { label: "Products", options: products.map((entry) => entry.name) },
    { label: "Services", options: services.map((entry) => entry.name) },
    { label: "Other", options: ["Something else, or not sure"] },
  ].filter((group) => group.options.length > 0);
  const selected = [...products, ...services].find((entry) => entry.slug === item)?.name ?? "";

  return (
    <div data-hide-contact-bar="">
      <PageHeader title={h1} intro={intro} crumbs={[{ label: h1, href: ROUTES.quote }]} />
      <div className="page-width grid gap-9 py-8 md:gap-14 md:py-14 lg:grid-cols-[1.35fr_1fr] xl:gap-24 xl:py-20">
        <QuoteForm
          groups={groups}
          selected={selected}
          capacity={readCapacity(capacity)}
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
