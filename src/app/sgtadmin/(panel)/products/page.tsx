import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ProductList } from "@/components/admin/lists/product-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listNames, listProducts } from "@/lib/admin/queries";

export const metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [products, categories, search] = await Promise.all([
    listProducts(),
    listNames("categories"),
    searchParams,
  ]);
  return (
    <>
      <AdminHeading
        title="Products"
        intro="The systems you sell. Turn a switch off to hide one from visitors."
        action={{ label: "Add product", href: `${ADMIN_ROUTES.products}/new` }}
      />
      <ProductList
        products={products}
        categories={categories}
        initialNotice={listNotice(search, products, "product")}
      />
    </>
  );
}
