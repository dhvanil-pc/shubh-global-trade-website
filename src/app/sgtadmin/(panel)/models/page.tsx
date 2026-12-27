import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listModels, listNames } from "@/lib/admin/queries";

export const metadata = { title: "Product Range" };

export default async function AdminModelsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [models, products, search] = await Promise.all([listModels(), listNames("products"), searchParams]);
  return (
    <>
      <AdminHeading
        title="Product Range"
        intro="The sizes and models of each product. Use the switch to show or hide one on the website."
        action={{ label: "Add model", href: `${ADMIN_ROUTES.models}/new` }}
      />
      <ItemList
        table="product_models"
        noun="model"
        orderHint="Each product page shows its own models in this order."
        groupFilter={{ label: "Product", all: "All products", options: products.map(({ name }) => name) }}
        initialNotice={listNotice(search, models, "model")}
        items={models.map((model) => ({
          id: model.id,
          name: model.name,
          detail: [model.productName, model.capacity, model.price].filter(Boolean).join(", "),
          image: model.image,
          isPublished: model.isPublished,
          group: model.productName,
          editHref: `${ADMIN_ROUTES.models}/${model.id}`,
        }))}
      />
    </>
  );
}
