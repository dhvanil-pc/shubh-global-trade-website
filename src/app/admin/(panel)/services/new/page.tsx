import { AdminHeading } from "@/components/admin/admin-heading";
import { ServiceForm } from "@/components/admin/service-form";
import { ROUTES } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add service" };

export default async function NewServicePage() {
  const order = await nextOrder("services");
  return (
    <>
      <AdminHeading
        title="Add a service"
        intro="Only the name and the short description are needed. You can add the rest later."
        back={{ label: "All services", href: ROUTES.adminServices }}
      />
      <ServiceForm service={null} nextOrder={order} hasAi={hasAiKey()} />
    </>
  );
}
