import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ModelForm } from "@/components/admin/model-form";
import { hasAiKey } from "@/config/server-settings";
import { listNames, nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add model" };

/** "?product=" comes from the button beside a product, so the model belongs to it from the start. */
export default async function NewModelPage({ searchParams }: PageProps<"/sgtadmin/models/new">) {
  const [{ product }, products, order] = await Promise.all([
    searchParams,
    listNames("products"),
    nextOrder("product_models"),
  ]);
  const chosen = products.find(({ id }) => id === product);
  return (
    <>
      <AdminHeading
        title="Add a model"
        intro={
          chosen
            ? `A new model of ${chosen.name}. Only its name is needed. You can add the rest later.`
            : "Only the product and the name are needed. You can add the rest later."
        }
        back={{ label: "All models", href: ADMIN_ROUTES.models }}
      />
      <ModelForm
        hasAi={hasAiKey()}
        model={null}
        products={products}
        productId={chosen?.id}
        nextOrder={order}
      />
    </>
  );
}
