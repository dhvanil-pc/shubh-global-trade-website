import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ItemGone } from "@/components/admin/item-gone";
import { ServiceForm } from "@/components/admin/service-form";
import { SendOn } from "@/components/admin/send-on";
import { servicePath } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { deleteItem } from "@/lib/admin/item-actions";
import { savedSettings } from "@/content/site-settings";
import { findService, readSettings } from "@/lib/admin/queries";

export const metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [service, settings] = await Promise.all([findService(id), readSettings()]);
  if (!service) return <ItemGone />;
  /* Links that carry the ID end up on the short address. */
  if (id !== service.slug) return <SendOn href={`${ADMIN_ROUTES.services}/${service.slug}`} />;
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
        companyName={(settings ?? savedSettings).companyName}
      />
      <DeleteSection
        noun="service"
        onDelete={deleteItem.bind(null, "services", service.id)}
        name={service.name}
      />
    </>
  );
}
