import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { Industries } from "@/components/home/industries";
import { KeyFacts } from "@/components/home/key-facts";
import { ProcessSteps } from "@/components/home/process-steps";
import { ProductsOverview } from "@/components/home/products-overview";
import { ProjectsShowcase } from "@/components/home/projects-showcase";
import { ServicesOverview } from "@/components/home/services-overview";
import { WhyUs } from "@/components/home/why-us";
import { ClientLogos } from "@/components/shared/client-logos";
import { CtaBand } from "@/components/shared/cta-band";
import { JsonLd } from "@/components/shared/json-ld";
import { ROUTES } from "@/config/routes";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo/metadata";
import { localBusinessData, websiteData } from "@/lib/seo/structured-data";
import { getSettings } from "@/lib/site";

export const generateMetadata = () => pageMetadata(ROUTES.home);

export default async function HomePage() {
  const [{ products, services }, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <>
      <JsonLd data={localBusinessData(settings)} />
      <JsonLd data={websiteData(settings)} />
      <Hero />
      <KeyFacts />
      <ProductsOverview products={products} />
      <ServicesOverview services={services} />
      <Industries products={products} services={services} />
      <ProjectsShowcase />
      <ClientLogos />
      <WhyUs />
      <ProcessSteps />
      <Faq />
      <CtaBand />
    </>
  );
}
