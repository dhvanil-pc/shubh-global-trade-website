"use client";

import { Expand, House, Pencil } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { AdminLink } from "@/components/admin/admin-link";
import { ListFrame } from "@/components/admin/lists/list-frame";
import { ItemRow, RowList, ShowSwitch, Thumbnail } from "@/components/admin/lists/list-row";
import { PhotoPreview } from "@/components/admin/lists/photo-preview";
import type { NoticeContent } from "@/components/admin/notice";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/config/admin";
import type { ProjectSummary } from "@/lib/admin/queries";

const editHref = (project: ProjectSummary) => `${ADMIN_ROUTES.projects}/${project.id}`;

/** Photos first: a grid of whole pictures, or a list for finding one by its words. */
export function ProjectList({
  projects,
  initialNotice,
}: {
  projects: ProjectSummary[];
  initialNotice: NoticeContent | null;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const groups = [...new Set(projects.map(({ groupName }) => groupName))];
  return (
    <ListFrame
      table="projects"
      noun="work photo"
      items={projects}
      addHref={`${ADMIN_ROUTES.projects}/new`}
      initialNotice={initialNotice}
      orderHint="Visitors see the photos in this order, group by group. The first one featured on the homepage shows large there."
      searchIn={(project) => `${project.name} ${project.groupName}`}
      group={{
        param: "group",
        label: "Group",
        all: "All groups",
        options: groups.map((name) => ({ value: name, label: name })),
        of: (project) => project.groupName,
      }}
      views={["grid", "list"]}
      orderAs="photos"
      pageSize={24}
    >
      {(shown, { change, view }) => (
        <>
          {view === "grid" ? (
            <ul className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:gap-4 xl:grid-cols-4">
              {shown.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpen={() => setOpenId(project.id)}
                  onChange={(isPublished) => change(project, isPublished)}
                />
              ))}
            </ul>
          ) : (
            <RowList>
              {shown.map((project) => (
                <ItemRow
                  key={project.id}
                  name={project.name}
                  editHref={editHref(project)}
                  thumbnail={<Thumbnail image={project.image} fit="cover" />}
                  isPublished={project.isPublished}
                  onChange={(isPublished) => change(project, isPublished)}
                  detail={<p className="mt-0.5 text-slate">{project.groupName}</p>}
                  aside={project.showOnHome && <HomeBadge />}
                />
              ))}
            </RowList>
          )}
          <PhotoPreview
            photos={shown.flatMap(({ id, name, image }) => (image ? [{ id, name, image }] : []))}
            openId={openId}
            onOpen={setOpenId}
          />
        </>
      )}
    </ListFrame>
  );
}

function HomeBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-soft px-2.5 py-1 text-sm leading-none font-medium text-blue">
      <House aria-hidden className="size-3.5 shrink-0" />
      Featured on homepage
    </span>
  );
}

interface ProjectCardProps {
  project: ProjectSummary;
  onOpen: () => void;
  onChange: (isPublished: boolean) => void;
}

function ProjectCard({ project, onOpen, onChange }: ProjectCardProps) {
  const { name, headline, title, groupName, image, showOnHome, isPublished } = project;
  return (
    <li className="admin-card @container flex flex-col overflow-hidden transition-shadow duration-150 hover:shadow-md">
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          disabled={!image}
          aria-label={`Preview the photo of ${name}`}
          className="group/photo relative block aspect-[4/3] w-full bg-stage -outline-offset-2!"
        >
          {image && (
            <Image
              src={image.src}
              alt=""
              fill
              sizes="(min-width: 1280px) 320px, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 94vw"
              className="object-contain"
            />
          )}
          <span
            aria-hidden
            className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-control bg-white/95 text-blue transition-opacity duration-150 pointer-fine:opacity-0 pointer-fine:group-hover/photo:opacity-100 pointer-fine:group-focus-visible/photo:opacity-100"
          >
            <Expand className="size-4" />
          </span>
        </button>
        {showOnHome && (
          <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-white">
            <HomeBadge />
          </span>
        )}
      </div>
      <div className="flex grow flex-col p-3.5">
        <h2 className="text-lg leading-snug">
          <AdminLink href={editHref(project)} className="transition-colors duration-150 hover:text-blue">
            {headline}
          </AdminLink>
        </h2>
        <p className="leading-snug text-ink">{title}</p>
        <p className="mt-1 mb-2.5 text-[0.9375rem] text-slate lg:text-sm">{groupName}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2">
          <ShowSwitch name={name} isPublished={isPublished} onChange={onChange} className="md:w-auto" />
          <Button asChild variant="outline" size="sm">
            <AdminLink href={editHref(project)} aria-label={`Edit ${name}`}>
              <Pencil aria-hidden className="size-4!" />
              {/* On a narrow card the pencil says it alone. */}
              <span className="@max-[15.5rem]:hidden">Edit</span>
            </AdminLink>
          </Button>
        </div>
      </div>
    </li>
  );
}
