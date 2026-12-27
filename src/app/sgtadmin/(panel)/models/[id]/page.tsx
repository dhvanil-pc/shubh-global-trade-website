import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ItemGone } from "@/components/admin/item-gone";
import { ModelForm } from "@/components/admin/model-form";
import { productPath } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { findModel, listProductNames } from "@/lib/admin/queries";

export const metadata = { title: "Edit model" };

export default async function EditModelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [model, products] = await Promise.all([findModel(id), listProductNames()]);
  if (!model) return <ItemGone />;
  const product = products.find((entry) => entry.id === model.productId && entry.isPublished);
  return (
    <>
      <AdminHeading
        title={model.name}
        intro="Visitors see your changes after you save. A star (*) marks what must be filled in."
        back={{ label: "All models", href: ADMIN_ROUTES.models }}
        publicHref={model.isPublished && product ? productPath(product.slug) : undefined}
      />
      <ModelForm
        hasAi={hasAiKey()}
        key={model.id}
        model={model}
        products={products}
        nextOrder={model.sortOrder}
      />
      <DeleteSection
        noun="model"
        onDelete={deleteItem.bind(null, "product_models", model.id)}
        name={model.name}
      />
    </>
  );
}
