import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { ROUTES, servicePath } from "@/config/routes";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listServices } from "@/lib/admin/queries";

export const metadata = { title: "Services" };

export default async function AdminServicesPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [services, search] = await Promise.all([listServices(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Services"
        intro="Use the switch to show or hide a service on the website."
        action={{ label: "Add service", href: `${ROUTES.adminServices}/new` }}
      />
      <ItemList
        table="services"
        noun="service"
        orderHint="This is the order visitors see on your homepage and on the Services page."
        initialNotice={listNotice(search, services)}
        items={services.map((service) => ({
          id: service.id,
          name: service.name,
          detail: service.shortDescription,
          image: service.image,
          isPublished: service.isPublished,
          editHref: `${ROUTES.adminServices}/${service.id}`,
          publicHref: servicePath(service.slug),
        }))}
      />
    </>
  );
}
