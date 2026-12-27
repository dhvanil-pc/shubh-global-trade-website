import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ServiceList } from "@/components/admin/lists/service-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listServices } from "@/lib/admin/queries";

export const metadata = { title: "Services" };

export default async function AdminServicesPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [services, search] = await Promise.all([listServices(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Services"
        intro="The work you do for customers. Turn a switch off to hide one from visitors."
        action={{ label: "Add service", href: `${ADMIN_ROUTES.services}/new` }}
      />
      <ServiceList services={services} initialNotice={listNotice(search, services, "service")} />
    </>
  );
}
