import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ProductForm } from "@/components/admin/product-form";
import { ROUTES } from "@/config/routes";
import { findProduct, listCategories, listServices } from "@/lib/admin/queries";

export const metadata = { title: "Edit product | Admin" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, services] = await Promise.all([
    findProduct(id),
    listCategories(),
    listServices(),
  ]);
  if (!product) notFound();
  return (
    <>
      <AdminHeading title={product.name} back={{ label: "Products", href: ROUTES.adminProducts }} />
      <ProductForm key={product.id} product={product} categories={categories} services={services} />
    </>
  );
}
