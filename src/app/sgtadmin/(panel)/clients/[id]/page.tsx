import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ClientForm } from "@/components/admin/client-form";
import { DeleteSection } from "@/components/admin/delete-section";
import { ItemGone } from "@/components/admin/item-gone";
import { ROUTES } from "@/config/routes";
import { deleteItem } from "@/lib/admin/item-actions";
import { findClient } from "@/lib/admin/queries";

export const metadata = { title: "Edit client" };

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const client = await findClient((await params).id);
  if (!client) return <ItemGone />;
  return (
    <>
      <AdminHeading
        title={client.name}
        intro="Visitors see your changes after you save. A star (*) marks what must be filled in."
        back={{ label: "All clients", href: ADMIN_ROUTES.clients }}
        publicHref={client.isPublished ? ROUTES.home : undefined}
      />
      <ClientForm key={client.id} client={client} nextOrder={client.sortOrder} />
      <DeleteSection
        noun="client"
        onDelete={deleteItem.bind(null, "clients", client.id)}
        name={client.name}
      />
    </>
  );
}
