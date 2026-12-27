import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ProductForm } from "@/components/admin/product-form";
import { hasAiKey } from "@/config/server-settings";
import { listNames, nextOrder } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  const [categories, services, order, { companyName }] = await Promise.all([
    listNames("categories"),
    listNames("services"),
    nextOrder("products"),
    getSettings(),
  ]);
  return (
    <>
      <AdminHeading
        title="Add a product"
        intro="Only the name and the subtitle are needed. You can add the rest later."
        back={{ label: "All products", href: ADMIN_ROUTES.products }}
      />
      <ProductForm
        product={null}
        categories={categories}
        services={services}
        nextOrder={order}
        hasAi={hasAiKey()}
        companyName={companyName}
      />
    </>
  );
}
