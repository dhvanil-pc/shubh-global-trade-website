"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Empty, LivePreview } from "@/components/admin/live-preview";
import { FeatureList } from "@/components/catalog/feature-list";
import { SpecTable } from "@/components/catalog/spec-table";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { buttonVariants } from "@/components/ui/button";
import { homeContent } from "@/content/home";
import { pageContent } from "@/content/pages";
import { cn } from "@/lib/utils";
import type { ModelValues, ProductValues, ServiceValues } from "@/schemas/catalog";

const { actions } = homeContent;

/** The two buttons of a card, as a picture only. */
function CardButtons({ size, className }: { size?: "sm"; className: string }) {
  return (
    <>
      <span className={cn(buttonVariants({ size }), className)}>{actions.enquire}</span>
      <span className={cn(buttonVariants({ variant: "outline", size }), className)}>{actions.details}</span>
    </>
  );
}

/** The website's own card, redrawn with every letter typed, as computers and phones show it. */
export function CardPreview({ kind, isNew }: { kind: "product" | "service"; isNew: boolean }) {
  const { control } = useFormContext<ProductValues & ServiceValues>();
  const [name, shortDescription, images, capacityLabel, isPublished] = useWatch({
    control,
    name: ["name", "shortDescription", "images", "capacityLabel", "isPublished"],
  });
  return (
    <LivePreview hint="The card on your homepage." isNew={isNew} isPublished={isPublished} hasSizes>
      {(size) => {
        const isPhone = size === "phone";
        return (
          <div
            inert
            className={cn(
              "mx-auto overflow-hidden rounded-card border border-line wrap-anywhere",
              isPhone ? "max-w-72" : "max-w-96",
            )}
          >
            <CatalogPhoto
              image={kind === "service" ? images.at(-1) : images[0]}
              decorative
              stage
              sizes="384px"
              className={cn(
                "[&_img]:object-[var(--focus,50%)_62%] [&_img.on-stage]:p-[3%]",
                isPhone ? "aspect-[3/2]" : "aspect-square",
              )}
            />
            <div className={isPhone ? "p-4" : "p-6"}>
              <p className="text-card leading-tight font-[650] text-navy [font-stretch:95%]">
                {name || <Empty>Name</Empty>}
              </p>
              {kind === "product" && capacityLabel && (
                <p className="figures mt-1 text-xl text-blue">{capacityLabel}</p>
              )}
              <p className="mt-2 text-[1.0625rem] leading-normal">
                {shortDescription || <Empty>The subtitle shows here.</Empty>}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <CardButtons className="min-h-12 grow basis-[7.25rem] px-2 whitespace-nowrap" />
              </div>
            </div>
          </div>
        );
      }}
    </LivePreview>
  );
}

/** The same for one model of a product range: its card, and below it what "View details" opens. */
export function ModelPreview({ isNew }: { isNew: boolean }) {
  const { control } = useFormContext<ModelValues>();
  const [name, shortDescription, images, capacity, price, specifications, features, isPublished] = useWatch({
    control,
    name: [
      "name",
      "shortDescription",
      "images",
      "capacity",
      "price",
      "specifications",
      "features",
      "isPublished",
    ],
  });
  const rows = (specifications ?? []).filter((row) => row.label && row.value);
  /** A new model shows which box goes where. After that an empty box shows nothing, as on the website. */
  const missing = (words: string) => isNew && <Empty>{words}</Empty>;
  return (
    <LivePreview hint="The card on the product page." isNew={isNew} isPublished={isPublished}>
      {() => (
        <div inert className="mx-auto max-w-80 wrap-anywhere">
          <CatalogPhoto
            image={images[0]}
            decorative
            stage
            sizes="320px"
            className="aspect-[4/3] rounded-control"
          />
          <div className="pt-3">
            <p className="text-lg leading-snug font-semibold text-navy">
              {name || <Empty>Model name</Empty>}
            </p>
            <p className="figures text-base text-blue">{capacity || missing("Capacity")}</p>
            <p className="figures font-semibold text-navy">{price || missing("Price")}</p>
            <p className="mt-1 text-[0.9375rem] leading-snug">{shortDescription || missing("Subtitle")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <CardButtons size="sm" className="grow basis-[7.25rem] px-2 whitespace-nowrap" />
            </div>
          </div>
          <div className="mt-5 space-y-4 border-t border-line pt-4">
            <p className="text-sm text-slate">After pressing {actions.details}:</p>
            <div>
              <p className="mb-2 font-semibold text-navy">{pageContent.product.specifications}</p>
              {rows.length > 0 ? (
                <SpecTable specifications={rows} />
              ) : (
                <p>
                  <Empty>Your details show here.</Empty>
                </p>
              )}
            </div>
            <div>
              <p className="mb-2 font-semibold text-navy">{pageContent.product.features}</p>
              {features?.length ? (
                <FeatureList features={features} />
              ) : (
                <p>
                  <Empty>Your features show here.</Empty>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </LivePreview>
  );
}
