import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ProjectForm } from "@/components/admin/project-form";
import { ROUTES } from "@/config/routes";
import { deleteItem } from "@/lib/admin/item-actions";
import { findProject, listNames, listProjectGroups } from "@/lib/admin/queries";

export const metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, groups, products] = await Promise.all([
    findProject(id),
    listProjectGroups(),
    listNames("products"),
  ]);
  if (!project) notFound();
  return (
    <>
      <AdminHeading
        title={project.title}
        intro="Change what you need, then press Save changes."
        back={{ label: "All projects", href: ROUTES.adminProjects }}
        publicHref={project.isPublished ? ROUTES.projects : undefined}
      />
      <ProjectForm
        key={project.id}
        project={project}
        groups={groups}
        products={products}
        nextOrder={project.sortOrder}
      />
      <DeleteSection
        noun="project"
        onDelete={deleteItem.bind(null, "projects", project.id)}
        name={project.title}
      />
    </>
  );
}
