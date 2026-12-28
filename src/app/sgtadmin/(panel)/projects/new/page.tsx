import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ProjectForm } from "@/components/admin/project-form";
import { listNames, listProjectGroups, nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add work photo" };

export default async function NewProjectPage() {
  const [groups, products, order] = await Promise.all([
    listProjectGroups(),
    listNames("products"),
    nextOrder("projects"),
  ]);
  return (
    <>
      <AdminHeading
        title="Add a work photo"
        intro="A photo and two short lines are enough."
        back={{ label: "All work photos", href: ADMIN_ROUTES.projects }}
      />
      <ProjectForm project={null} groups={groups} products={products} nextOrder={order} />
    </>
  );
}
