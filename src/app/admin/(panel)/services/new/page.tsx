import { AdminHeading } from "@/components/admin/admin-heading";
import { ServiceForm } from "@/components/admin/service-form";
import { ROUTES } from "@/config/routes";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata = { title: "Add service | Admin" };

export default async function NewServicePage() {
  await requireAdmin();
  return (
    <>
      <AdminHeading title="Add service" back={{ label: "Services", href: ROUTES.adminServices }} />
      <ServiceForm service={null} />
    </>
  );
}
