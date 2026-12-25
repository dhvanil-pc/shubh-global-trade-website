import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ServiceForm } from "@/components/admin/service-form";
import { ROUTES, servicePath } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { findService } from "@/lib/admin/queries";

export const metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const service = await findService((await params).id);
  if (!service) notFound();
  return (
    <>
      <AdminHeading
        title={service.name}
        intro="Change what you need, then press Save changes."
        back={{ label: "All services", href: ROUTES.adminServices }}
        publicHref={service.isPublished ? servicePath(service.slug) : undefined}
      />
      <ServiceForm key={service.id} service={service} nextOrder={service.sortOrder} hasAi={hasAiKey()} />
      <DeleteSection
        noun="service"
        onDelete={deleteItem.bind(null, "services", service.id)}
        name={service.name}
      />
    </>
  );
}
