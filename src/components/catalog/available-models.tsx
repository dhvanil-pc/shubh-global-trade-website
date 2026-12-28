import { BLOCK, HEADING } from "@/components/catalog/detail-layout";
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

/**
 * The models of one product, as cards of one size, however many there are (the owner asked for this). Without
 * models there is no section. Phones show a low card: small picture, words, two buttons. Empty values are left out.
 */
export function AvailableModels({ product, models }: { product: Product; models: ProductModel[] }) {
  if (models.length === 0) return null;
  return (
    <section data-reveal="" aria-labelledby="models-heading" className={cn(BLOCK, "pt-0!")}>
      <h2 id="models-heading" className={HEADING}>
        {TEXT.models}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 md:gap-4.5 xl:gap-7">
        {models.map((model) => (
          <ModelCard key={model.id} product={product} model={model} />
        ))}
      </ul>
    </section>
  );
}

function ModelCard({ product, model }: { product: Product; model: ProductModel }) {
  return (
    <li className="grid grid-cols-[min(6rem,30vw)_minmax(0,1fr)] content-start gap-3 overflow-hidden rounded-raised bg-mist p-3 sm:flex sm:flex-col sm:gap-0 sm:p-0">
      <CatalogPhoto
        image={model.images[0]}
        stage
        sizes="(min-width: 1280px) 410px, (min-width: 768px) 31vw, (min-width: 640px) 47vw, 96px"
        className="aspect-[5/4] self-start max-sm:rounded-control sm:w-full [&_p]:hidden"
      />
      <div className="min-w-0 sm:grow sm:px-5 sm:pt-4">
        <h3 className="text-lg leading-snug font-semibold text-navy sm:text-card">{model.name}</h3>
        {model.capacity && <p className="figures text-base text-blue sm:text-lg">{model.capacity}</p>}
        {model.price && <p className="figures font-semibold text-navy">{model.price}</p>}
        {model.shortDescription && (
          <p className="mt-1 text-[0.9375rem] leading-snug sm:mt-1.5 sm:text-base sm:leading-normal">
            {model.shortDescription}
          </p>
        )}
      </div>
      <div
        className={cn("col-span-full flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:p-5 sm:pt-4", phoneRow)}
      >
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
