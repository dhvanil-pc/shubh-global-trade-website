import { Breadcrumbs, type Crumb } from "@/components/shared/breadcrumbs";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { JsonLd } from "@/components/shared/json-ld";
import { breadcrumbData } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

interface PageHeaderProps {
  title: string;
  intro: string;
  crumbs: Crumb[];
  /** Runs to the right edge on wide screens. Cut-out products stand on the pale blue stage. */
  image?: CatalogImage;
  children?: React.ReactNode;
}

export function PageHeader({ title, intro, crumbs, image, children }: PageHeaderProps) {
  return (
    <div className="on-navy bg-navy text-white @container">
      <JsonLd data={breadcrumbData(crumbs)} />
      <div className={cn(image && "grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]")}>
        <div
          className={cn(
            "pt-3 pb-6 md:py-10 xl:pt-8",
            image ? "pad-page-start pr-(--gutter) xl:pr-16 xl:pb-14" : "page-width",
          )}
        >
          <Breadcrumbs items={crumbs} />
          <h1 className={cn("mt-2 text-h1 md:mt-6 xl:mt-9", !image && "max-w-[24ch]")}>{title}</h1>
          <p className="mt-4 max-w-[54ch] text-lede text-sky max-md:mt-2.5 max-md:leading-normal xl:mt-5">
            {intro}
          </p>
          {children}
        </div>
        {image && (
          <CatalogPhoto
            image={image}
            priority
            stage
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="aspect-[2/1] md:aspect-[16/10] lg:aspect-auto lg:min-h-[24rem]"
          />
        )}
      </div>
    </div>
  );
}
