import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ProjectList } from "@/components/admin/lists/project-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listProjects } from "@/lib/admin/queries";

export const metadata = { title: "Our Work" };

export default async function AdminProjectsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [projects, search] = await Promise.all([listProjects(), searchParams]);
  return (
    <>
      <AdminHeading
        title="Our Work"
        intro="Photos of your finished work. Press a photo to see all of it."
        action={{ label: "Add work photo", href: `${ADMIN_ROUTES.projects}/new` }}
      />
      <ProjectList projects={projects} initialNotice={listNotice(search, projects, "work photo")} />
    </>
  );
}
