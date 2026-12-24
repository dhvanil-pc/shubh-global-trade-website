import { IndustryExplorer, type Industry } from "@/components/home/industry-explorer";
import { SectionHeading } from "@/components/shared/section-heading";
import { productPath, servicePath } from "@/config/routes";
import { homeContent } from "@/content/home";
import type { Product, Service } from "@/types/catalog";

interface IndustriesProps {
  products: Product[];
  services: Service[];
}

/** Each kind of place with the systems that suit it. Unpublished products and services drop out by themselves. */
export function Industries({ products, services }: IndustriesProps) {
  const { heading, intro, items } = homeContent.industries;
  const links = new Map([
    ...products.map(({ slug, name }) => [slug, { slug, name, href: productPath(slug) }] as const),
    ...services.map(({ slug, name }) => [slug, { slug, name, href: servicePath(slug) }] as const),
  ]);
  const industries: Industry[] = items.map((item) => ({
    ...item,
    systems: item.systems.flatMap((slug) => links.get(slug) ?? []),
  }));
  return (
    <section aria-labelledby="industries-heading" className="bg-tide">
      <div className="page-width section-space">
        <SectionHeading id="industries-heading" heading={heading} intro={intro}>
          <IndustryExplorer industries={industries} />
        </SectionHeading>
      </div>
    </section>
  );
}
