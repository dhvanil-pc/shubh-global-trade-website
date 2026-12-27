import { FeatureList } from "@/components/catalog/feature-list";
import { ModelDialog } from "@/components/catalog/model-dialog";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { SpecTable } from "@/components/catalog/spec-table";
import { WhatsAppButton } from "@/components/shared/call-buttons";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { EnquireButton, phoneRow, phoneRowButton } from "@/components/shared/contact-buttons";
import { homeContent } from "@/content/home";
import { pageContent } from "@/content/pages";
import { cn } from "@/lib/utils";
import type { Product, ProductModel } from "@/types/catalog";

const TEXT = pageContent.product;

/** The models of one product, compact, four to a row on computers. Empty values are left out. */
export function AvailableModels({ product, models }: { product: Product; models: ProductModel[] }) {
  if (models.length === 0) return null;
  return (
    <section data-reveal="" aria-labelledby="models-heading" className="page-width py-8 md:py-10 xl:py-12">
      <h2 id="models-heading" className="mb-4 text-title">
        {TEXT.models}
      </h2>
      <ul className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {models.map((model) => (
          <li
            key={model.id}
            className="grid grid-cols-[5rem_minmax(0,1fr)] content-start gap-x-3 gap-y-3 sm:flex sm:flex-col"
          >
            <CatalogPhoto
              image={model.images[0]}
              stage
              sizes="(min-width: 1024px) 23vw, (min-width: 768px) 31vw, (min-width: 640px) 46vw, 80px"
              className={cn(
                "aspect-[4/3] rounded-control [&_p]:hidden sm:w-full",
                !model.images[0] && "bg-mist",
              )}
            />
            <div className="min-w-0 sm:grow">
              <h3 className="text-lg leading-snug font-semibold text-navy">{model.name}</h3>
              {model.capacity && <p className="figures text-base text-blue">{model.capacity}</p>}
              {model.price && <p className="figures font-semibold text-navy">{model.price}</p>}
              {model.shortDescription && (
                <p className="mt-1 text-[0.9375rem] leading-snug">{model.shortDescription}</p>
              )}
            </div>
            <div className={cn("col-span-full flex flex-col gap-2 sm:flex-row sm:flex-wrap", phoneRow)}>
              <EnquireButton
                size="sm"
                item={model.id}
                name={model.name}
                className={cn(phoneRowButton, "sm:grow")}
              />
              <ModelDialog
                label={homeContent.actions.details}
                name={model.name}
                size="sm"
                className={cn(phoneRowButton, "sm:grow")}
              >
                <ModelDetails product={product} model={model} />
              </ModelDialog>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ModelDetails({ product, model }: { product: Product; model: ProductModel }) {
  const hasPhotos = model.images.length > 0;
  return (
    <div className={cn("grid items-start gap-6", hasPhotos && "md:grid-cols-2")}>
      {hasPhotos && (
        <div className="min-w-0">
          <ProductGallery images={model.images} />
        </div>
      )}
      <div className="min-w-0 space-y-5">
        <div>
          {model.capacity && <p className="figures text-h3 text-blue">{model.capacity}</p>}
          {model.price && <p className="figures text-lg font-semibold text-navy">{model.price}</p>}
          {model.shortDescription && <p className="mt-2">{model.shortDescription}</p>}
        </div>
        {model.specifications.length > 0 && (
          <div>
            <h3 className="mb-2 text-h3">{TEXT.specifications}</h3>
            <SpecTable specifications={model.specifications} />
          </div>
        )}
        {model.features.length > 0 && (
          <div>
            <h3 className="mb-2 text-h3">{TEXT.features}</h3>
            <FeatureList features={model.features} />
          </div>
        )}
        <div className={cn("flex flex-col gap-3 sm:flex-row", phoneRow)}>
          <EnquireButton item={model.id} name={model.name} className={phoneRowButton} />
          <WhatsAppButton
            message={`Hi, I would like details of ${model.name} (${product.name}).`}
            className={phoneRowButton}
          />
        </div>
      </div>
    </div>
  );
}
