import Link from "next/link";
import { ArrowRight, Clock, Landmark, MapPin, Phone, type LucideIcon } from "lucide-react";
import { BLOCK, HEADING, TWO_UP } from "@/components/catalog/detail-layout";
import { AskUs } from "@/components/shared/ask-us";
import { CallButton } from "@/components/shared/call-buttons";
import { phoneRow, phoneRowCompact, QuoteButton } from "@/components/shared/contact-buttons";
import { CtaBand } from "@/components/shared/cta-band";
import { ItemQuestions } from "@/components/shared/item-questions";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { externalProps } from "@/components/shared/social-links";
import { GEM_SELLER_ID } from "@/config/company";
import { productPath, ROUTES, servicePath } from "@/config/routes";
import type { CityContent } from "@/content/cities";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { localBusinessData } from "@/lib/seo/structured-data";
import { getSettings } from "@/lib/site";
import {
  directionsHref,
  formatPhone,
  fullAddress,
  openingRows,
  phoneHref,
  shopPlace,
} from "@/lib/site/contact";
import { cn, fill } from "@/lib/utils";
import type { SiteSettings } from "@/types/site";

/** A city we work in most: who comes, what we do there, what the water is like, and questions from there. */
export async function CityPage({ content }: { content: CityContent }) {
  const [settings, { products, services }] = await Promise.all([getSettings(), getCatalog()]);
  const details = { place: shopPlace(settings), phone: formatPhone(settings.phone) };
  const { city, path, h1, intro, local, work, water, questions, cta } = content;
  /* What is hidden in the panel is left out here too. */
  const shown = new Set([
    ...products.map(({ slug }) => productPath(slug)),
    ...services.map(({ slug }) => servicePath(slug)),
  ]);
  const jobs = work.items.filter(({ href }) => shown.has(href));

  return (
    <>
      <JsonLd data={localBusinessData(settings)} />
      <PageHeader title={h1} intro={fill(intro, details)} crumbs={[{ label: city, href: path }]}>
        <div className={cn("mt-5 flex flex-wrap gap-3 md:mt-7", phoneRow)}>
          <QuoteButton size="lg" variant="inverse" className={phoneRowCompact} />
          <CallButton size="lg" variant="outline-inverse" isShort="phone" className={phoneRowCompact} />
        </div>
      </PageHeader>

      <section aria-labelledby="local-heading" className={cn(BLOCK, TWO_UP)}>
        <div>
          <h2 id="local-heading" className={HEADING}>
            {fill(local.heading, details)}
          </h2>
          <div className="max-w-[60ch] space-y-3 text-lede">
            {local.text.map((text) => (
              <p key={text}>{fill(text, details)}</p>
            ))}
          </div>
        </div>
        <ShopFacts settings={settings} />
      </section>

      {jobs.length > 0 && (
        <section data-reveal="" aria-labelledby="work-heading" className="bg-mist">
          <div className={BLOCK}>
            <h2 id="work-heading" className="text-h2">
              {work.heading}
            </h2>
            <p className="mt-2 max-w-[60ch] text-lede">{work.intro}</p>
            <ul className="mt-5 grid gap-x-10 border-t-2 border-navy sm:grid-cols-2 md:mt-7">
              {jobs.map(({ title, text, href }) => (
                <li key={href} className="border-b border-line">
                  <Link prefetch href={href} className="group flex h-full gap-4 py-4 md:py-5">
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
            <div className="mt-3 flex flex-wrap gap-x-7">
              <TextLink href={ROUTES.products}>All products</TextLink>
              <TextLink href={ROUTES.services}>All services</TextLink>
              <TextLink href={ROUTES.projects}>Photos of our work</TextLink>
            </div>
          </div>
        </section>
      )}

      <section data-reveal="" aria-labelledby="water-heading" className="on-navy bg-navy-services text-white">
        <div className={cn(BLOCK, TWO_UP)}>
          <div>
            <h2 id="water-heading" className={HEADING}>
              {water.heading}
            </h2>
            <div className="max-w-[60ch] space-y-3 text-lede">
              {water.text.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
          <div>
            <dl className="border-t-2 border-sky">
              {water.figures.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse border-b border-sky/30 py-4">
                  <dt className="mt-1 max-w-[46ch] leading-normal text-sky">{label}</dt>
                  <dd className="figures text-title leading-tight">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[0.9375rem] text-sky">
              <span className="max-md:block">Source: </span>
              <a
                href={water.source.href}
                {...externalProps}
                className="text-link inline-block py-2 max-md:py-2.5"
              >
                {water.source.label}
              </a>
            </p>
          </div>
        </div>
      </section>

      <ItemQuestions
        heading={questions.heading}
        questions={questions.items.map((item) => ({ ...item, answer: fill(item.answer, details) }))}
        aside={<AskUs />}
      />

      <CtaBand words={cta} />
    </>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link prefetch href={href} className="text-link inline-flex min-h-11 items-center text-lede">
      {children}
    </Link>
  );
}

/** Address, phone and hours from Website Settings, and our number on GeM. */
function ShopFacts({ settings }: { settings: SiteSettings }) {
  const phones = [settings.phone, settings.phoneSecondary].filter((phone) => phone !== null);
  return (
    <dl className="divide-y divide-line border-t-2 border-b border-t-navy border-b-line">
      <Fact icon={MapPin} name="Our shop">
        <address className="max-w-[40ch] not-italic">{fullAddress(settings)}</address>
        <a
          href={directionsHref(settings)}
          {...externalProps}
          className="text-link inline-flex min-h-11 items-center"
        >
          Get directions
        </a>
      </Fact>
      <Fact icon={Phone} name="Call us">
        <div className="flex flex-wrap gap-x-6">
          {phones.map((phone) => (
            <a
              key={phone}
              href={phoneHref(phone)}
              className="figures inline-flex min-h-11 items-center text-lede text-navy transition-colors duration-150 hover:text-blue"
            >
              {formatPhone(phone)}
            </a>
          ))}
        </div>
      </Fact>
      <Fact icon={Clock} name="When we are open">
        {openingRows(settings.hours).map((entry) => (
          <p key={entry.label} className="flex flex-wrap justify-between gap-x-6">
            <span>{entry.label}</span>
            <span className="figures text-navy">{entry.display}</span>
          </p>
        ))}
      </Fact>
      <Fact icon={Landmark} name={pageContent.gem.label}>
        {pageContent.gem.idLabel}: <span className="figures text-navy">{GEM_SELLER_ID}</span>
      </Fact>
    </dl>
  );
}

function Fact({ icon: Icon, name, children }: { icon: LucideIcon; name: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3.5 py-4">
      <dt className="contents">
        <Icon aria-hidden className="size-6 stroke-[1.6] text-blue" />
        <span className="font-semibold text-navy">{name}</span>
      </dt>
      <dd className="col-start-2 mt-0.5">{children}</dd>
    </div>
  );
}
