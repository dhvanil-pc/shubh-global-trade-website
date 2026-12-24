import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ServiceForm } from "@/components/admin/service-form";
import { ROUTES } from "@/config/routes";
import { findService } from "@/lib/admin/queries";

export const metadata = { title: "Edit service | Admin" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const service = await findService((await params).id);
  if (!service) notFound();
  return (
    <>
      <AdminHeading title={service.name} back={{ label: "Services", href: ROUTES.adminServices }} />
      <ServiceForm key={service.id} service={service} />
    </>
  );
}
