import { notFound, redirect } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ProductForm } from "@/components/admin/product-form";
import { productPath } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { findProduct, listNames } from "@/lib/admin/queries";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, services] = await Promise.all([
    findProduct(id),
    listNames("categories"),
    listNames("services"),
  ]);
  if (!product) notFound();
  /* Links that carry the ID end up on the short address. */
  if (id !== product.slug) redirect(`${ADMIN_ROUTES.products}/${product.slug}`);
  return (
    <>
      <AdminHeading
        title={product.name}
        intro="Change what you need, then press Save changes."
        back={{ label: "All products", href: ADMIN_ROUTES.products }}
        publicHref={product.isPublished ? productPath(product.slug) : undefined}
      />
      <ProductForm
        key={product.id}
        product={product}
        categories={categories}
        services={services}
        nextOrder={product.sortOrder}
        hasAi={hasAiKey()}
      />
      <DeleteSection
        noun="product"
        onDelete={deleteItem.bind(null, "products", product.id)}
        name={product.name}
      />
    </>
  );
}
