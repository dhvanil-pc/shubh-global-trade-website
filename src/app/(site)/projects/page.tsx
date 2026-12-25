import Link from "next/link";
import { CtaBand } from "@/components/shared/cta-band";
import { PageHeader } from "@/components/shared/page-header";
import { PhotoGallery } from "@/components/shared/photo-gallery";
import { productPath, ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSiteContent } from "@/lib/site";
import { groupProjects, toPhotos } from "@/lib/site/projects";

export const generateMetadata = () => pageMetadata(ROUTES.projects);

const CRUMBS = [{ label: "Projects", href: ROUTES.projects }];

export default async function ProjectsPage() {
  const [{ projects }, { products }] = await Promise.all([getSiteContent(), getCatalog()]);
  const { h1, intro } = pageContent.projects;
  return (
    <>
      <PageHeader title={h1} intro={intro} crumbs={CRUMBS} />
      <div className="page-width section-space space-y-10 md:space-y-16 xl:space-y-24">
        {groupProjects(projects, products).map((group, index) => (
          <section key={group.heading} aria-label={group.heading}>
            <div className="mb-3 flex flex-wrap md:mb-6 items-baseline justify-between gap-x-8 xl:mb-8">
              <h2 className="text-h2">{group.heading}</h2>
              {group.product && (
                <Link
                  prefetch
                  href={productPath(group.product.slug)}
                  className="text-link inline-flex min-h-11 items-center text-lede"
                >
                  {group.product.name}
                </Link>
              )}
            </div>
            <PhotoGallery photos={toPhotos(group.projects)} layout="rows" preload={index === 0} />
          </section>
        ))}
        <p className="text-lede">
          <Link prefetch href={ROUTES.products} className="text-link">
            Compare RO plants and softeners by capacity
          </Link>
        </p>
      </div>
      <CtaBand />
    </>
  );
}
