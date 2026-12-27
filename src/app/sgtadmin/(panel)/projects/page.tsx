import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listProjects } from "@/lib/admin/queries";

export const metadata = { title: "Projects" };

export default async function AdminProjectsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [projects, search] = await Promise.all([listProjects(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Projects"
        intro="Photos of your finished work. Use the switch to show or hide one."
        action={{ label: "Add project", href: `${ADMIN_ROUTES.projects}/new` }}
      />
      <ItemList
        table="projects"
        noun="project"
        orderHint="Visitors see the projects in this order, group by group. The first one marked for the homepage shows large there."
        groupFilter={{
          label: "Group",
          all: "All groups",
          options: [...new Set(projects.map(({ groupName }) => groupName))],
        }}
        initialNotice={listNotice(search, projects, "project")}
        items={projects.map((project) => ({
          id: project.id,
          name: `${project.headline}: ${project.name}`,
          detail: [project.groupName, project.showOnHome && "also on the homepage"]
            .filter(Boolean)
            .join(", "),
          image: project.image && { ...project.image, fit: "cover" },
          isPublished: project.isPublished,
          group: project.groupName,
          editHref: `${ADMIN_ROUTES.projects}/${project.id}`,
        }))}
      />
    </>
  );
}
