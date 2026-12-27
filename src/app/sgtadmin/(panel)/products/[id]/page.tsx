import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ItemGone } from "@/components/admin/item-gone";
import { ProductForm } from "@/components/admin/product-form";
import { SendOn } from "@/components/admin/send-on";
import { productPath } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { savedSettings } from "@/content/site-settings";
import { findProductWithModels, listNames, readSettings } from "@/lib/admin/queries";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [found, categories, services, settings] = await Promise.all([
    findProductWithModels(id),
    listNames("categories"),
    listNames("services"),
    readSettings(),
  ]);
  if (!found) return <ItemGone />;
  const { product, models } = found;
  /* Links that carry the ID end up on the short address. */
  if (id !== product.slug) return <SendOn href={`${ADMIN_ROUTES.products}/${product.slug}`} />;
  return (
    <>
      <AdminHeading
        title={product.name}
        intro="Visitors see your changes after you save. A star (*) marks what must be filled in."
        back={{ label: "All products", href: ADMIN_ROUTES.products }}
        publicHref={product.isPublished ? productPath(product.slug) : undefined}
      />
      <ProductForm
        key={product.id}
        product={product}
        models={models}
        categories={categories}
        services={services}
        nextOrder={product.sortOrder}
        hasAi={hasAiKey()}
        companyName={(settings ?? savedSettings).companyName}
      />
      <DeleteSection
        noun="product"
        onDelete={deleteItem.bind(null, "products", product.id)}
        name={product.name}
      />
    </>
  );
}
