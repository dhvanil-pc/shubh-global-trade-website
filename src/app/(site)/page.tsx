import type { Metadata } from "next";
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
import { pageMeta } from "@/content/page-meta";
import { getCatalog } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo/metadata";
import { localBusinessData } from "@/lib/seo/structured-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = buildMetadata({ ...pageMeta["/"], path: ROUTES.home });

export default async function HomePage() {
  const { products, services } = await getCatalog();
  return (
    <>
      <JsonLd data={localBusinessData()} />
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
