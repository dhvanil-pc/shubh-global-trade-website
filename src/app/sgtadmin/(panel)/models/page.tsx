import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ModelList } from "@/components/admin/lists/model-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listModels, listProducts } from "@/lib/admin/queries";

export const metadata = { title: "Product Range" };

export default async function AdminModelsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [models, products, search] = await Promise.all([listModels(), listProducts(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Product Range"
        intro="The sizes and models of each product, shown on its page."
        action={{ label: "Add model", href: `${ADMIN_ROUTES.models}/new` }}
      />
      <ModelList models={models} products={products} initialNotice={listNotice(search, models, "model")} />
    </>
  );
}
