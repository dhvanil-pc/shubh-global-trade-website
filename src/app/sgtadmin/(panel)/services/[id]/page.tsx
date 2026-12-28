import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ItemGone } from "@/components/admin/item-gone";
import { ServiceForm } from "@/components/admin/service-form";
import { SendOn } from "@/components/admin/send-on";
import { servicePath } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { findService } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";

export const metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [service, { companyName }] = await Promise.all([findService(id), getSettings()]);
  if (!service) return <ItemGone />;
  /* The short address works too, but it can be changed in this form. The ID stays the same after saving. */
  if (id !== service.id) return <SendOn href={`${ADMIN_ROUTES.services}/${service.id}`} />;
  return (
    <>
      <AdminHeading
        title={service.name}
        intro="Visitors see your changes after you save. A star (*) marks what must be filled in."
        back={{ label: "All services", href: ADMIN_ROUTES.services }}
        publicHref={service.isPublished ? servicePath(service.slug) : undefined}
      />
      <ServiceForm
        key={service.id}
        service={service}
        nextOrder={service.sortOrder}
        hasAi={hasAiKey()}
        companyName={companyName}
      />
      <DeleteSection
        noun="service"
        onDelete={deleteItem.bind(null, "services", service.id)}
        name={service.name}
      />
    </>
  );
}
