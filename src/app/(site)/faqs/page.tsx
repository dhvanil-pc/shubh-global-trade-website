import { AskUs } from "@/components/shared/ask-us";
import { CtaBand } from "@/components/shared/cta-band";
import { FaqList } from "@/components/shared/faq-list";
import { JsonLd } from "@/components/shared/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { faqData } from "@/lib/seo/structured-data";
import { getSiteContent } from "@/lib/site";
import type { CatalogImage } from "@/types/catalog";

/** Also the picture beside a shared link, until another one is chosen in SEO Settings. */
const HEADER_IMAGE: CatalogImage = {
  src: "/images/pages/water-testing-tds-hardness.jpg",
  alt: "Hand testing a glass of water with a digital tester, beside small test vials",
  fit: "cover",
};

export const generateMetadata = () => pageMetadata(ROUTES.faqs, HEADER_IMAGE);

const CRUMBS = [{ label: "FAQs", href: ROUTES.faqs }];

/** Every question of the admin panel. The homepage shows the first of them. */
export default async function FaqsPage() {
  const { faqs } = await getSiteContent();
  const { h1, intro } = pageContent.faqs;
  return (
    <>
      {faqs.length > 0 && <JsonLd data={faqData(faqs)} />}
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} image={HEADER_IMAGE} />
      <div className="page-width section-space grid items-start gap-x-16 gap-y-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] xl:gap-x-20">
        <FaqList faqs={faqs} nameAs="h2" />
        <div className="[overflow-anchor:none] lg:sticky lg:top-28">
          <AskUs nameAs="h2" isOnNavy />
        </div>
      </div>
      <CtaBand />
    </>
  );
}
