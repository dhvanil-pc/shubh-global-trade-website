import { AdminHeading } from "@/components/admin/admin-heading";
import { ProjectForm } from "@/components/admin/project-form";
import { ROUTES } from "@/config/routes";
import { listNames, listProjectGroups, nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add project" };

export default async function NewProjectPage() {
  const [groups, products, order] = await Promise.all([
    listProjectGroups(),
    listNames("products"),
    nextOrder("projects"),
  ]);
  return (
    <>
      <AdminHeading
        title="Add a project"
        intro="A photo and two short lines are enough."
        back={{ label: "All projects", href: ROUTES.adminProjects }}
      />
      <ProjectForm project={null} groups={groups} products={products} nextOrder={order} />
    </>
  );
}
