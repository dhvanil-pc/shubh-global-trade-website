import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ModelForm } from "@/components/admin/model-form";
import { hasAiKey } from "@/config/server-settings";
import { listNames, nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add model" };

export default async function NewModelPage() {
  const [products, order] = await Promise.all([listNames("products"), nextOrder("product_models")]);
  return (
    <>
      <AdminHeading
        title="Add a model"
        intro="Only the product and the name are needed. You can add the rest later."
        back={{ label: "All models", href: ADMIN_ROUTES.models }}
      />
      <ModelForm hasAi={hasAiKey()} model={null} products={products} nextOrder={order} />
    </>
  );
}
