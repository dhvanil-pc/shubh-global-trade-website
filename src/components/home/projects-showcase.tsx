import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PhotoGallery } from "@/components/shared/photo-gallery";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { getCatalog } from "@/lib/catalog";
import { homeContent } from "@/content/home";
import { getSiteContent } from "@/lib/site";
import { SHOWCASE_PHOTOS, toPhotos } from "@/lib/site/projects";

/** The projects marked for the homepage. Without any, the section is left out. */
export async function ProjectsShowcase() {
  const [{ projects }, { products }] = await Promise.all([getSiteContent(), getCatalog()]);
  const shown = projects.filter((project) => project.showOnHome).slice(0, SHOWCASE_PHOTOS);
  if (shown.length === 0) return null;
  const { heading, intro, link } = homeContent.projects;
  return (
    <section aria-labelledby="projects-heading" className="bg-mist">
      <div className="page-width section-space">
        <SectionHeading
          id="projects-heading"
          heading={heading}
          intro={intro}
          action={
            <Button asChild size="lg" className="max-md:w-full">
              <Link prefetch href={ROUTES.projects}>
                {link}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        >
          <PhotoGallery photos={toPhotos(shown, products)} layout={shown.length > 2 ? "showcase" : "grid"} />
        </SectionHeading>
      </div>
    </section>
  );
}
