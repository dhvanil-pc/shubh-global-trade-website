import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listClients } from "@/lib/admin/queries";

export const metadata = { title: "Clients" };

export default async function AdminClientsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [clients, search] = await Promise.all([listClients(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Clients"
        intro="The logos on your homepage and About page, five in a row on a computer and two on a phone."
        action={{ label: "Add client", href: `${ADMIN_ROUTES.clients}/new` }}
      />
      <ItemList
        table="clients"
        noun="client"
        orderHint="Visitors see the logos in this order."
        initialNotice={listNotice(search, clients, "client")}
        items={clients.map((client) => ({
          id: client.id,
          name: client.name,
          detail: client.detail ?? "",
          image: client.image && { ...client.image, fit: "contain" },
          isPublished: client.isPublished,
          editHref: `${ADMIN_ROUTES.clients}/${client.id}`,
        }))}
      />
    </>
  );
}
