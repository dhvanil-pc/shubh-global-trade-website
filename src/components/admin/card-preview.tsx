"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { FeatureList } from "@/components/catalog/feature-list";
import { SpecTable } from "@/components/catalog/spec-table";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { buttonVariants } from "@/components/ui/button";
import { homeContent } from "@/content/home";
import { pageContent } from "@/content/pages";
import { cn } from "@/lib/utils";
import type { ModelValues, ProductValues, ServiceValues } from "@/schemas/catalog";

/** The website's own card, redrawn with every letter typed. Its buttons are only a picture. */
export function CardPreview({ kind }: { kind: "product" | "service" }) {
  const { control } = useFormContext<ProductValues & ServiceValues>();
  const [name, shortDescription, images, capacityLabel, isPublished] = useWatch({
    control,
    name: ["name", "shortDescription", "images", "capacityLabel", "isPublished"],
  });
  const buttonClasses = "grow basis-[7.25rem] px-2 whitespace-nowrap";
  return (
    <section aria-labelledby="preview-heading" className="rounded-card bg-tide p-5">
      <h2 id="preview-heading" className="text-h3">
        How visitors see it
      </h2>
      <p className="mt-1 mb-4">
        {isPublished ? "This is the card on your website." : "Hidden now. It will look like this."}
      </p>
      <div inert className="mx-auto max-w-sm overflow-hidden rounded-card bg-white">
        <CatalogPhoto
          image={kind === "service" ? images.at(-1) : images[0]}
          decorative
          stage
          sizes="384px"
          className="aspect-[3/2]"
        />
        <div className="p-4">
          <p className="text-card leading-tight font-[650] text-navy [font-stretch:95%]">
            {name || <span className="text-slate">Name</span>}
          </p>
          {kind === "product" && capacityLabel && (
            <p className="figures mt-1 text-xl text-blue">{capacityLabel}</p>
          )}
          <p className="mt-2 leading-normal">
            {shortDescription || <span className="text-slate">The subtitle shows here.</span>}
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <span className={cn(buttonVariants(), buttonClasses)}>{homeContent.actions.enquire}</span>
            <span className={cn(buttonVariants({ variant: "outline" }), buttonClasses)}>
              {homeContent.actions.details}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The same for one model of a product range: its card, and below it what "View details" opens. An empty
 * part says what will show there, so it is clear which box goes where.
 */
export function ModelPreview() {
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
  const buttonClasses = "grow basis-[7.25rem] px-2 whitespace-nowrap";
  const rows = (specifications ?? []).filter((row) => row.label && row.value);
  const empty = (words: string) => <span className="font-normal text-slate">{words}</span>;
  return (
    <section aria-labelledby="preview-heading" className="rounded-card bg-tide p-5">
      <h2 id="preview-heading" className="text-h3">
        How visitors see it
      </h2>
      <p className="mt-1 mb-4">
        {isPublished ? "This is the card on the product page." : "Hidden now. It will look like this."}
      </p>
      <div inert className="mx-auto max-w-sm overflow-hidden rounded-card bg-white">
        <CatalogPhoto image={images[0]} decorative stage sizes="384px" className="aspect-[4/3]" />
        <div className="p-4 wrap-anywhere">
          <p className="text-lg leading-snug font-semibold text-navy">{name || empty("Model name")}</p>
          <p className="figures text-base text-blue">{capacity || empty("Capacity")}</p>
          <p className="figures font-semibold text-navy">{price || empty("Price")}</p>
          <p className="mt-1 text-[0.9375rem] leading-snug">{shortDescription || empty("Subtitle")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className={cn(buttonVariants({ size: "sm" }), buttonClasses)}>
              {homeContent.actions.enquire}
            </span>
            <span className={cn(buttonVariants({ variant: "outline", size: "sm" }), buttonClasses)}>
              {homeContent.actions.details}
            </span>
          </div>
        </div>
      </div>
      <p className="mt-4 mb-2">After pressing {homeContent.actions.details}:</p>
      <div inert className="mx-auto max-w-sm space-y-4 rounded-card bg-white p-4 wrap-anywhere">
        <div>
          <p className="mb-2 font-semibold text-navy">{pageContent.product.specifications}</p>
          {rows.length > 0 ? <SpecTable specifications={rows} /> : <p>{empty("Your details show here.")}</p>}
        </div>
        <div>
          <p className="mb-2 font-semibold text-navy">{pageContent.product.features}</p>
          {features?.length ? (
            <FeatureList features={features} />
          ) : (
            <p>{empty("Your features show here.")}</p>
          )}
        </div>
      </div>
    </section>
  );
}
