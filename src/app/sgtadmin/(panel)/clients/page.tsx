import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ClientList } from "@/components/admin/lists/client-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listClients } from "@/lib/admin/queries";

export const metadata = { title: "Clients" };

export default async function AdminClientsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [clients, search] = await Promise.all([listClients(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Clients"
        intro="These logos show on your homepage and on the About page."
        action={{ label: "Add client", href: `${ADMIN_ROUTES.clients}/new` }}
      />
      <ClientList clients={clients} initialNotice={listNotice(search, clients, "client")} />
    </>
  );
}
