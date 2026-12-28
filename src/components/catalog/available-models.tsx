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
 * The models of one product. The number of models decides the layout, so no row is left half empty: one is a wide
 * card with its main figures, two share the row, and more stand in a grid. Without models there is no section.
 * Phones show every model as a low card: small picture, words, two buttons. Empty values are left out.
 */
export function AvailableModels({ product, models }: { product: Product; models: ProductModel[] }) {
  if (models.length === 0) return null;
  const layout = models.length === 1 ? "one" : models.length === 2 ? "two" : "grid";
  /* Three, four or five to a row would each leave a hole somewhere: 3, 5 and 6 fit threes, 4, 7 and 8 fit fours. */
  const isFours = models.length === 4 || models.length > 6;
  return (
    <section data-reveal="" aria-labelledby="models-heading" className={cn(BLOCK, "pt-0!")}>
      <h2 id="models-heading" className={HEADING}>
        {TEXT.models}
      </h2>
      <ul
        className={cn(
          "grid gap-3 sm:gap-4 md:gap-5",
          layout === "two" && "md:grid-cols-2",
          layout === "grid" && "sm:grid-cols-2 md:grid-cols-3",
          layout === "grid" && isFours && "md:max-lg:grid-cols-2 lg:grid-cols-4",
        )}
      >
        {models.map((model) => (
          <ModelCard key={model.id} product={product} model={model} layout={layout} />
        ))}
      </ul>
    </section>
  );
}

interface ModelCardProps {
  product: Product;
  model: ProductModel;
  layout: "one" | "two" | "grid";
}

const MODEL_PHOTO_SIZES = {
  one: "(min-width: 1280px) 480px, (min-width: 640px) 38vw, 96px",
  two: "(min-width: 1280px) 270px, (min-width: 1024px) 21vw, (min-width: 768px) 46vw, (min-width: 640px) 38vw, 96px",
  grid: "(min-width: 1280px) 410px, (min-width: 768px) 31vw, (min-width: 640px) 46vw, 96px",
};

function ModelCard({ product, model, layout }: ModelCardProps) {
  const isOne = layout === "one";
  /* A model on its own has room for its main figures; all of them are under "View details". */
  const figures = isOne ? model.specifications.slice(0, 4) : [];
  return (
    <li
      className={cn(
        "grid grid-cols-[min(6rem,30vw)_minmax(0,1fr)] content-start gap-3 rounded-card bg-mist p-3",
        layout === "grid" && "sm:flex sm:flex-col sm:gap-0 sm:p-0",
        layout === "two" &&
          "sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-x-5 sm:gap-y-4 md:max-lg:flex md:max-lg:flex-col md:max-lg:gap-0 md:max-lg:p-0 lg:p-5",
        isOne && "sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-x-6 sm:gap-y-5 sm:p-5 lg:gap-x-10 lg:p-6",
      )}
    >
      <CatalogPhoto
        image={model.images[0]}
        stage
        sizes={MODEL_PHOTO_SIZES[layout]}
        className={cn(
          "aspect-[4/3] self-start rounded-control [&_p]:hidden",
          layout === "grid" && "sm:w-full sm:rounded-t-card sm:rounded-b-none",
          layout === "two" &&
            "md:max-lg:w-full md:max-lg:rounded-t-card md:max-lg:rounded-b-none lg:row-span-2",
          /* The width comes first, so the photo grows with the words beside it and never over them. */
          isOne && "sm:row-span-2 sm:w-full sm:self-stretch",
        )}
      />
      <div
        className={cn(
          "min-w-0",
          layout === "grid" && "sm:grow sm:px-4 sm:pt-3.5",
          layout === "two" && "md:max-lg:grow md:max-lg:px-4 md:max-lg:pt-3.5",
          isOne && "sm:self-end",
        )}
      >
        <h3 className={cn("text-lg leading-snug font-semibold text-navy", isOne && "sm:text-title")}>
          {model.name}
        </h3>
        {model.capacity && (
          <p className={cn("figures text-base text-blue", isOne && "sm:mt-1 sm:text-xl")}>{model.capacity}</p>
        )}
        {model.price && <p className="figures font-semibold text-navy">{model.price}</p>}
        {model.shortDescription && (
          <p
            className={cn(
              "mt-1 text-[0.9375rem] leading-snug",
              isOne && "sm:mt-2.5 sm:max-w-[60ch] sm:text-base sm:leading-normal",
            )}
          >
            {model.shortDescription}
          </p>
        )}
        {figures.length > 0 && (
          <dl
            className={cn(
              "mt-4 grid gap-x-8 border-t border-line max-md:hidden",
              figures.length > 1 && "lg:grid-cols-2",
            )}
          >
            {figures.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-x-4 border-b border-line py-2 lg:last:odd:col-span-full"
              >
                <dt className="text-slate">{row.label}</dt>
                <dd className="figures text-right text-navy">{row.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div
        className={cn(
          "col-span-full flex flex-col gap-2 sm:flex-row sm:flex-wrap",
          phoneRow,
          layout === "grid" && "sm:p-4",
          layout === "two" && "md:max-lg:p-4 lg:col-span-1 lg:col-start-2 lg:self-end",
          isOne && "sm:col-span-1 sm:col-start-2 sm:max-w-md sm:self-start",
        )}
      >
        <EnquireButton
          size="sm"
          item={model.id}
          name={model.name}
          className={cn(phoneRowButton, "sm:grow", isOne && "sm:min-h-12 sm:text-base")}
        />
        <ModelDialog
          label={homeContent.actions.details}
          name={model.name}
          size="sm"
          className={cn(phoneRowButton, "sm:grow", isOne && "sm:min-h-12 sm:text-base")}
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
