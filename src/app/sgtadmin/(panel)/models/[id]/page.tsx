import { notFound } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ModelForm } from "@/components/admin/model-form";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { findModel, listNames } from "@/lib/admin/queries";

export const metadata = { title: "Edit model" };

export default async function EditModelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [model, products] = await Promise.all([findModel(id), listNames("products")]);
  if (!model) notFound();
  return (
    <>
      <AdminHeading
        title={model.name}
        intro="Change what you need, then press Save changes."
        back={{ label: "All models", href: ADMIN_ROUTES.models }}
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
