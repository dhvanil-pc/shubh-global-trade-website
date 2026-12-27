import { SHEETS, SHEETS_START } from "@/components/catalog/item-sheet";
import { CtaBand } from "@/components/shared/cta-band";
import { JumpNav } from "@/components/shared/jump-nav";
import { PageHeader } from "@/components/shared/page-header";
import { PhotoGallery } from "@/components/shared/photo-gallery";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSiteContent } from "@/lib/site";
import { slugify } from "@/lib/slugify";
import { groupProjects, toPhotos } from "@/lib/site/projects";
import { cn } from "@/lib/utils";

export const generateMetadata = () => pageMetadata(ROUTES.projects);

const CRUMBS = [{ label: "Projects", href: ROUTES.projects }];

export default async function ProjectsPage() {
  const [{ projects }, { products }] = await Promise.all([getSiteContent(), getCatalog()]);
  const { h1, intro } = pageContent.projects;
  const groups = groupProjects(projects);
  return (
    <>
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} />
      <div>
        {groups.length > 1 && (
          <JumpNav
            label="Jump to a group"
            items={groups.map(({ heading }) => ({ id: slugify(heading), name: heading }))}
          />
        )}
        <div className={cn("page-width section-space", SHEETS, SHEETS_START)}>
          {groups.map((group, index) => (
            <section
              key={group.heading}
              id={slugify(group.heading)}
              aria-label={group.heading}
              className="scroll-mt-2 md:scroll-mt-4"
            >
              <h2 className="mb-3 text-h2 md:mb-6">{group.heading}</h2>
              <PhotoGallery photos={toPhotos(group.projects, products)} layout="grid" preload={index === 0} />
            </section>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
