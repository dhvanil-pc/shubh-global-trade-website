import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ServiceForm } from "@/components/admin/service-form";
import { hasAiKey } from "@/config/server-settings";
import { nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add service" };

export default async function NewServicePage() {
  const order = await nextOrder("services");
  return (
    <>
      <AdminHeading
        title="Add a service"
        intro="Only the name and the subtitle are needed. You can add the rest later."
        back={{ label: "All services", href: ADMIN_ROUTES.services }}
      />
      <ServiceForm service={null} nextOrder={order} hasAi={hasAiKey()} />
    </>
  );
}
