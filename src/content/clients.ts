export interface Client {
  name: string;
  /** Extra wording from the original site, shown under the name. */
  detail?: string;
  logo: string;
  width: number;
  height: number;
}

/** The nine clients shown on the original website, in the same order. */
export const clients: Client[] = [
  { name: "Kishor Classes", logo: "/images/clients/kishor-classes.webp", width: 480, height: 298 },
  {
    name: "Gandhinagar Police",
    logo: "/images/clients/gandhinagar-police.webp",
    width: 240,
    height: 240,
  },
  {
    name: "Gujarat Samachar",
    logo: "/images/clients/gujarat-samachar.webp",
    width: 211,
    height: 132,
  },
  { name: "Papaya Care", logo: "/images/clients/papaya-care.webp", width: 260, height: 85 },
  { name: "JK Hospital", logo: "/images/clients/jk-hospital.webp", width: 480, height: 149 },
  { name: "Dev Group", logo: "/images/clients/dev-group.webp", width: 187, height: 69 },
  { name: "RWorld Cinemas", logo: "/images/clients/rworld-cinemas.webp", width: 185, height: 54 },
  {
    name: "Bapu College",
    detail: "Bapu Gujarat Knowledge Village",
    logo: "/images/clients/bapu-college.webp",
    width: 262,
    height: 360,
  },
  {
    name: "Ananta Education",
    logo: "/images/clients/ananta-education.webp",
    width: 210,
    height: 259,
  },
];
