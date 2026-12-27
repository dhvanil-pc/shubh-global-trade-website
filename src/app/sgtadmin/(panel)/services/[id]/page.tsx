import { notFound, redirect } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ServiceForm } from "@/components/admin/service-form";
import { servicePath } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { findService } from "@/lib/admin/queries";

export const metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = await findService(id);
  if (!service) notFound();
  /* Links that carry the ID end up on the short address. */
  if (id !== service.slug) redirect(`${ADMIN_ROUTES.services}/${service.slug}`);
  return (
    <>
      <AdminHeading
        title={service.name}
        intro="Change what you need, then press Save changes."
        back={{ label: "All services", href: ADMIN_ROUTES.services }}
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
