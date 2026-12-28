import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { ItemGone } from "@/components/admin/item-gone";
import { ProjectForm } from "@/components/admin/project-form";
import { ROUTES } from "@/config/routes";
import { deleteItem } from "@/lib/admin/item-actions";
import { findProject, listNames, listProjectGroups } from "@/lib/admin/queries";

export const metadata = { title: "Edit work photo" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, groups, products] = await Promise.all([
    findProject(id),
    listProjectGroups(),
    listNames("products"),
  ]);
  if (!project) return <ItemGone />;
  // Some projects have the same words and differ only in size.
  const name = `${project.headline}: ${project.title}`;
  return (
    <>
      <AdminHeading
        title={name}
        intro="Visitors see your changes after you save. A star (*) marks what must be filled in."
        back={{ label: "All work photos", href: ADMIN_ROUTES.projects }}
        publicHref={project.isPublished ? ROUTES.projects : undefined}
      />
      <ProjectForm
        key={project.id}
        project={project}
        groups={groups}
        products={products}
        nextOrder={project.sortOrder}
      />
      <DeleteSection noun="work photo" onDelete={deleteItem.bind(null, "projects", project.id)} name={name} />
    </>
  );
}
