import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemTable } from "@/components/admin/item-table";
import { productPath, ROUTES } from "@/config/routes";
import { listCategories, listProducts } from "@/lib/admin/queries";

export const metadata = { title: "Products | Admin" };

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  return (
    <>
      <AdminHeading title="Products" action={{ label: "Add product", href: `${ROUTES.adminProducts}/new` }} />
      <ItemTable
        table="products"
        noun="product"
        items={products.map((product) => ({
          id: product.id,
          name: product.name,
          detail: (product.categoryId && categoryNames.get(product.categoryId)) || "No category",
          image: product.images[0]?.src ?? null,
          isPublished: product.isPublished,
          editHref: `${ROUTES.adminProducts}/${product.id}`,
          publicHref: productPath(product.slug),
        }))}
      />
    </>
  );
}
