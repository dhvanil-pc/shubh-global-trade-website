import { notFound } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ClientForm } from "@/components/admin/client-form";
import { DeleteSection } from "@/components/admin/delete-section";
import { deleteItem } from "@/lib/admin/item-actions";
import { findClient } from "@/lib/admin/queries";

export const metadata = { title: "Edit client" };

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const client = await findClient((await params).id);
  if (!client) notFound();
  return (
    <>
      <AdminHeading
        title={client.name}
        intro="Change what you need, then press Save changes."
        back={{ label: "All clients", href: ADMIN_ROUTES.clients }}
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
