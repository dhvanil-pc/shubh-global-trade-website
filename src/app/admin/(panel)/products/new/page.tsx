import { AdminHeading } from "@/components/admin/admin-heading";
import { ProductForm } from "@/components/admin/product-form";
import { ROUTES } from "@/config/routes";
import { listCategories, listServices } from "@/lib/admin/queries";

export const metadata = { title: "Add product | Admin" };

export default async function NewProductPage() {
  const [categories, services] = await Promise.all([listCategories(), listServices()]);
  return (
    <>
      <AdminHeading title="Add product" back={{ label: "Products", href: ROUTES.adminProducts }} />
      <ProductForm product={null} categories={categories} services={services} />
    </>
  );
}
