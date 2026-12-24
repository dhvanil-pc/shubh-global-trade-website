import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PhotoGallery } from "@/components/shared/photo-gallery";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { homeContent } from "@/content/home";
import { homeProjects } from "@/content/projects";

export function ProjectsShowcase() {
  const { heading, intro, link } = homeContent.projects;
  const { wide, medium, tall } = homeProjects;
  return (
    <section aria-labelledby="projects-heading" className="bg-mist">
      <div className="page-width section-space">
        <SectionHeading
          id="projects-heading"
          heading={heading}
          intro={intro}
          action={
            <Button asChild size="lg" className="max-md:w-full">
              <Link href={ROUTES.projects}>
                {link}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        >
          <PhotoGallery photos={[wide, medium, ...tall]} layout="showcase" />
        </SectionHeading>
      </div>
    </section>
  );
}
