import { FormHelp } from "@/components/forms/form-help";
import { QuoteDialog } from "@/components/forms/quote-dialog";
import { MobileContactBar } from "@/components/layout/mobile-contact-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { InViewObserver } from "@/components/shared/in-view-observer";
import { PageTransition } from "@/components/shared/page-transition";
import { getQuoteOptions } from "@/lib/catalog/quote-options";
import { getSettings } from "@/lib/site";
import { formatPhone } from "@/lib/site/contact";

/** Every page shows the business details from the database, so pages are drawn on request from the cached copy. */
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ groups, choices }, { phone }] = await Promise.all([getQuoteOptions(), getSettings()]);
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-blue"
      >
        Skip to content
      </a>
      <SiteHeader />
      <PageTransition>
        <main id="main" className="grow bg-white">
          {children}
        </main>
      </PageTransition>
      <SiteFooter />
      <MobileContactBar />
      <InViewObserver />
      <QuoteDialog groups={groups} choices={choices} phone={formatPhone(phone)} help={<FormHelp />} />
    </div>
  );
}
