import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { ROUTES } from "@/config/routes";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listClients } from "@/lib/admin/queries";

export const metadata = { title: "Clients" };

export default async function AdminClientsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [clients, search] = await Promise.all([listClients(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Clients"
        intro="The logos on your homepage and About page. They stand three in a row, so 3, 6, 9 or 12 look best."
        action={{ label: "Add client", href: `${ROUTES.adminClients}/new` }}
      />
      <ItemList
        table="clients"
        noun="client"
        orderHint="Visitors see the logos in this order."
        initialNotice={listNotice(search, clients)}
        items={clients.map((client) => ({
          id: client.id,
          name: client.name,
          detail: client.detail ?? "",
          image: client.image && { ...client.image, fit: "contain" },
          isPublished: client.isPublished,
          editHref: `${ROUTES.adminClients}/${client.id}`,
        }))}
      />
    </>
  );
}
