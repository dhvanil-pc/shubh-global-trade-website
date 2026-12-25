import type { Client } from "@/types/site";

/**
 * The nine clients shown on the original website, in the same order.
 * The saved copy: the start content of the database, and what visitors see when it cannot be reached.
 */
export const savedClients: Client[] = [
  {
    id: "00000000-0000-4000-8000-000000002001",
    name: "Kishor Classes",
    detail: null,
    logo: {
      src: "/images/clients/kishor-classes.webp",
      alt: "",
      width: 480,
      height: 298,
    },
    sortOrder: 10,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002002",
    name: "Gandhinagar Police",
    detail: null,
    logo: {
      src: "/images/clients/gandhinagar-police.webp",
      alt: "",
      width: 240,
      height: 240,
    },
    sortOrder: 20,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002003",
    name: "Gujarat Samachar",
    detail: null,
    logo: {
      src: "/images/clients/gujarat-samachar.webp",
      alt: "",
      width: 211,
      height: 132,
    },
    sortOrder: 30,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002004",
    name: "Papaya Care",
    detail: null,
    logo: {
      src: "/images/clients/papaya-care.webp",
      alt: "",
      width: 260,
      height: 85,
    },
    sortOrder: 40,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002005",
    name: "JK Hospital",
    detail: null,
    logo: {
      src: "/images/clients/jk-hospital.webp",
      alt: "",
      width: 480,
      height: 149,
    },
    sortOrder: 50,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002006",
    name: "Dev Group",
    detail: null,
    logo: {
      src: "/images/clients/dev-group.webp",
      alt: "",
      width: 187,
      height: 69,
    },
    sortOrder: 60,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002007",
    name: "RWorld Cinemas",
    detail: null,
    logo: {
      src: "/images/clients/rworld-cinemas.webp",
      alt: "",
      width: 185,
      height: 54,
    },
    sortOrder: 70,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002008",
    name: "Bapu College",
    detail: "Bapu Gujarat Knowledge Village",
    logo: {
      src: "/images/clients/bapu-college.webp",
      alt: "",
      width: 262,
      height: 360,
    },
    sortOrder: 80,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000002009",
    name: "Ananta Education",
    detail: null,
    logo: {
      src: "/images/clients/ananta-education.webp",
      alt: "",
      width: 210,
      height: 259,
    },
    sortOrder: 90,
    isPublished: true,
  },
];
