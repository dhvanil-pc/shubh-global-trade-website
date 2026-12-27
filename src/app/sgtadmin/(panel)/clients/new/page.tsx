import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ClientForm } from "@/components/admin/client-form";
import { nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add client" };

export default async function NewClientPage() {
  const order = await nextOrder("clients");
  return (
    <>
      <AdminHeading
        title="Add a client"
        intro="You need the name and the logo."
        back={{ label: "All clients", href: ADMIN_ROUTES.clients }}
      />
      <ClientForm client={null} nextOrder={order} />
    </>
  );
}
