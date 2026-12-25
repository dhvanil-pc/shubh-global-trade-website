import type { Product } from "@/types/catalog";
import type { Project } from "@/types/site";

/** The homepage arrangement: one wide photo, one medium and a row of five. */
export const SHOWCASE_PHOTOS = 7;

export interface ProjectGroup {
  heading: string;
  /** The product of the same kind, if visitors can see it. */
  product: Product | undefined;
  projects: Project[];
}

/** Projects with the same group name belong together. Groups follow the order of the projects. */
export function groupProjects(projects: Project[], products: Product[]): ProjectGroup[] {
  return [...Map.groupBy(projects, (project) => project.groupName)].map(([heading, members]) => ({
    heading,
    product: products.find((product) => members.some((project) => project.productId === product.id)),
    projects: members,
  }));
}

/** The browser gets only what the photo gallery shows. */
export const toPhotos = (projects: Project[]) =>
  projects.map(({ id, headline, title, image, focus }) => ({ id, headline, title, image, focus }));
