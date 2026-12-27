import Link from "next/link";
import { CtaBand } from "@/components/shared/cta-band";
import { PageHeader } from "@/components/shared/page-header";
import { PhotoGallery } from "@/components/shared/photo-gallery";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSiteContent } from "@/lib/site";
import { slugify } from "@/lib/slugify";
import { groupProjects, toPhotos } from "@/lib/site/projects";

export const generateMetadata = () => pageMetadata(ROUTES.projects);

const CRUMBS = [{ label: "Projects", href: ROUTES.projects }];

export default async function ProjectsPage() {
  const [{ projects }, { products }] = await Promise.all([getSiteContent(), getCatalog()]);
  const { h1, intro } = pageContent.projects;
  const groups = groupProjects(projects);
  return (
    <>
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} />
      {groups.length > 1 && (
        <nav aria-label="Jump to a group" className="page-width pt-5 md:pt-8">
          <ul className="flex flex-wrap gap-2">
            {groups.map(({ heading }) => (
              <li key={heading}>
                <Link
                  href={`#${slugify(heading)}`}
                  className="inline-flex min-h-11 items-center rounded-control bg-mist px-3.5 font-semibold text-navy hover:text-blue"
                >
                  {heading}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="page-width section-space space-y-10 md:space-y-16 xl:space-y-24">
        {groups.map((group, index) => (
          <section
            key={group.heading}
            id={slugify(group.heading)}
            aria-label={group.heading}
            className="scroll-mt-28"
          >
            <h2 className="mb-3 text-h2 md:mb-6 xl:mb-8">{group.heading}</h2>
            <PhotoGallery photos={toPhotos(group.projects, products)} layout="grid" preload={index === 0} />
          </section>
        ))}
      </div>
      <CtaBand />
    </>
  );
}
