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
  /** Only beside the words, from 1024 up: below that it would push down the form the visitor came for. */
  isImageBeside?: boolean;
  /** The part of the photo to keep in view, as a class for its image. */
  imageClassName?: string;
  children?: React.ReactNode;
}

export function PageHeader(props: PageHeaderProps) {
  const { title, intro, crumbs, image, isImageBeside, imageClassName, children } = props;
  return (
    <div className="on-navy bg-navy text-white @container">
      <JsonLd data={breadcrumbData(crumbs)} />
      <div
        className={cn(
          image && "grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
          /* A narrower photo leaves the title on one line, so the form below starts where it did without one. */
          image && isImageBeside && "lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]",
        )}
      >
        <div
          className={cn(
            "pt-3 pb-6 md:py-10 xl:pt-8",
            image ? "pad-page-start pr-(--gutter) xl:pr-16" : "page-width",
            image && !isImageBeside && "xl:pb-14",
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
            priority={isImageBeside ? "where-shown" : true}
            stage
            sizes={isImageBeside ? "(min-width: 1024px) 40vw, 100vw" : "(min-width: 1024px) 46.5vw, 100vw"}
            className={cn(
              isImageBeside
                ? "max-lg:hidden"
                : "aspect-[2/1] md:aspect-[16/10] lg:aspect-auto lg:min-h-[clamp(24rem,28vw,30rem)]",
              imageClassName,
            )}
          />
        )}
      </div>
    </div>
  );
}
