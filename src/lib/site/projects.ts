import { productPath } from "@/config/routes";
import type { Product } from "@/types/catalog";
import type { Project } from "@/types/site";

/** The homepage grid: four columns with the first photo twice as wide, so seven fill two even rows. */
export const SHOWCASE_PHOTOS = 7;

export interface ProjectGroup {
  heading: string;
  projects: Project[];
}

/** Projects with the same group name belong together. Groups follow the order of the projects. */
export function groupProjects(projects: Project[]): ProjectGroup[] {
  return [...Map.groupBy(projects, (project) => project.groupName)].map(([heading, members]) => ({
    heading,
    projects: members,
  }));
}

/** The browser gets only what the photo gallery shows. With products, each photo also links its own. */
export const toPhotos = (projects: Project[], products: Product[] = []) =>
  projects.map(({ id, headline, title, image, focus, productId }) => {
    const product = products.find((item) => item.id === productId);
    return {
      id,
      headline,
      title,
      image,
      focus,
      product: product && { name: product.name, href: productPath(product.slug) },
    };
  });
