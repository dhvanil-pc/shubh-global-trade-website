import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemTable } from "@/components/admin/item-table";
import { ROUTES, servicePath } from "@/config/routes";
import { listServices } from "@/lib/admin/queries";

export const metadata = { title: "Services | Admin" };

export default async function AdminServicesPage() {
  const services = await listServices();
  return (
    <>
      <AdminHeading title="Services" action={{ label: "Add service", href: `${ROUTES.adminServices}/new` }} />
      <ItemTable
        table="services"
        noun="service"
        items={services.map((service) => ({
          id: service.id,
          name: service.name,
          detail: service.shortDescription,
          image: service.images[0]?.src ?? null,
          isPublished: service.isPublished,
          editHref: `${ROUTES.adminServices}/${service.id}`,
          publicHref: servicePath(service.slug),
        }))}
      />
    </>
  );
}
