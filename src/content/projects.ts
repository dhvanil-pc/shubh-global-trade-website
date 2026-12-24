export interface ProjectPhoto {
  src: string;
  width: number;
  height: number;
  /** First line, shown large: the published capacity, or the kind of system when none was published. */
  headline: string;
  /** What was installed, as published on the original site. */
  title: string;
  alt: string;
  /** Part to keep when the photo is cropped, as a CSS object-position. */
  focus?: string;
  /** The same for phones, where every photo has one shape. */
  phoneFocus?: string;
}

export interface ProjectGroup {
  heading: string;
  /** The product of the same kind. */
  link: { label: string; href: string };
  photos: ProjectPhoto[];
}

const photo = (
  file: string,
  width: number,
  height: number,
  details: Pick<ProjectPhoto, "headline" | "title" | "alt" | "focus" | "phoneFocus">,
) => ({
  src: `/images/projects/${file}.webp`,
  width,
  height,
  ...details,
});

const softener = photo("softener-and-carbon-filter", 1600, 1200, {
  headline: "1,500 litres",
  title: "Water softener and media carbon filter",
  alt: "Two blue vessels with white pipework beside a white storage tank",
});
const poolFilter = photo("pool-filter-valves", 885, 590, {
  headline: "Pool filter",
  title: "Swimming pool filter vessels and valve pipework",
  alt: "Red pool filter vessels with white pipework and red valve handles",
});
const ro50 = photo("ro-50-lph-cooler-80-litre", 900, 1200, {
  headline: "50 LPH",
  title: "RO system with 80 litre water cooler",
  alt: "Wall-mounted RO system above a steel water cooler",
  focus: "50% 30%",
});
const ro100 = photo("ro-100-lph", 480, 864, {
  headline: "100 LPH",
  title: "RO system with 150 litre water cooler",
  alt: "RO system with three blue filter housings in a steel frame",
});
const ro120 = photo("ro-120-lph-cooler-150-litre", 480, 864, {
  headline: "120 LPH",
  title: "RO system with 150 litre water cooler",
  alt: "Steel water cooler below a wall-mounted RO system",
  phoneFocus: "50% 0%",
});
const ro25 = photo("ro-25-lph-cooler-40-litre", 480, 864, {
  headline: "25 LPH",
  title: "RO system with 40 litre water cooler and automation",
  alt: "Steel water cooler with two taps below an RO system",
});
const utcWall = photo("utc-ro-system", 900, 1200, {
  headline: "Wall-mounted RO",
  title: "RO unit with storage tank",
  alt: "White RO unit with a round storage tank on a wall",
});
const utcTable = photo("utc-ro-under-table", 480, 864, {
  headline: "Under-table RO",
  title: "RO system for a modern kitchen",
  alt: "RO unit and storage tank inside the cabinet below a kitchen sink",
});
const roUnit = photo("ro-25-lph-unit", 480, 864, {
  headline: "RO unit",
  title: "With automation",
  alt: "RO unit with three filter housings and pressure gauges on a blue frame",
});
const roOnSite = photo("frame-mounted-ro-on-site", 480, 864, {
  headline: "Frame-mounted",
  title: "RO system on site",
  alt: "RO system with two blue vessels and a control panel under a roof",
});
/** Homepage selection: one wide photo, one medium, then a row of tall ones. */
export const homeProjects = {
  wide: softener,
  medium: ro50,
  tall: [ro100, ro120, utcTable, roOnSite, ro25],
};

/** All photos of completed work. The tall ones are stills from the videos on the original site. */
export const projectGroups: ProjectGroup[] = [
  {
    heading: "Vessels and filters",
    link: { label: "Water softener plants", href: "/products/water-softener" },
    photos: [softener, poolFilter],
  },
  {
    heading: "RO systems with water coolers",
    link: { label: "Commercial RO systems", href: "/products/commercial-ro" },
    photos: [ro50, ro100, ro120, ro25],
  },
  {
    heading: "RO units and plants",
    link: { label: "Home RO systems", href: "/products/residential-ro" },
    photos: [utcWall, utcTable, roUnit, roOnSite],
  },
];

export const projectCount = projectGroups.reduce((total, group) => total + group.photos.length, 0);
