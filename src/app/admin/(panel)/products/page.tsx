import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { productPath, ROUTES } from "@/config/routes";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listProducts } from "@/lib/admin/queries";

export const metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [products, search] = await Promise.all([listProducts(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Products"
        intro="Use the switch to show or hide a product on the website."
        action={{ label: "Add product", href: `${ROUTES.adminProducts}/new` }}
      />
      <ItemList
        table="products"
        noun="product"
        orderHint="The first three products that are on the website show on your homepage. The Products page uses the same order inside each category."
        initialNotice={listNotice(search, products)}
        items={products.map((product) => ({
          id: product.id,
          name: product.name,
          detail: [product.categoryName ?? "No category", product.capacityLabel].filter(Boolean).join(", "),
          image: product.image,
          isPublished: product.isPublished,
          editHref: `${ROUTES.adminProducts}/${product.id}`,
          publicHref: productPath(product.slug),
        }))}
      />
    </>
  );
}
