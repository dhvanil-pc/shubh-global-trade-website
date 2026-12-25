"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { JobList } from "@/components/shared/job-list";
import { buttonVariants } from "@/components/ui/button";
import { homeContent } from "@/content/home";
import { cn } from "@/lib/utils";
import type { ProductValues, ServiceValues } from "@/schemas/catalog";

/** The website's own card, redrawn with every letter typed. Its buttons are only a picture. */
export function CardPreview({ kind }: { kind: "product" | "service" }) {
  const { control } = useFormContext<ProductValues & ServiceValues>();
  const [name, shortDescription, images, capacityLabel, includes, isPublished] = useWatch({
    control,
    name: ["name", "shortDescription", "images", "capacityLabel", "includes", "isPublished"],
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
          {kind === "product" ? (
            <p className="mt-2 leading-normal">
              {shortDescription || <span className="text-slate">The short description shows here.</span>}
            </p>
          ) : (
            <JobList items={includes ?? []} className="mt-3 space-y-1 leading-normal" />
          )}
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
