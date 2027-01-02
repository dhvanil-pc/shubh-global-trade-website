/** Shown under every table of figures. */
export const SPEC_NOTE =
  "These figures are a guide. The final specification depends on your water and your site, and is given in your quote.";

/** Headings and fixed sentences of every product page. Everything about one product comes from SGT Admin. */
export const productContent = {
  about: "Product Overview",
  places: "Where it is used",
  models: "Product Range",
  features: "Key Features",
  specifications: "Technical Specifications",
  support: "Installation and support",
  questions: "Questions about this product",
  /** Beside the questions of a product or service page: live blog posts about it. */
  guides: "Read more in our guides",
  related: "Related products",
  projects: "See our work",
  /** One plain line under a specification, by its name in small letters. Other names get none. */
  specHelp: {
    "operating pressure": "The water pressure the system works at, measured in PSI.",
    "recovery rate": "How much of the water fed in comes out purified.",
    "power consumption": "The electricity it uses while running.",
    process: "The way hardness is taken out of the water.",
    regeneration: "How the softener cleans itself, using salt.",
    "salt consumption": "The salt used to clean the softener.",
    stages: "The number of steps the water passes through.",
    "storage tank": "Purified water kept ready to use.",
    "purification capacity": "The water it can purify in one hour.",
  } as Record<string, string>,
  size: {
    heading: "Choosing the size",
    lines: [
      "Sizes are given in litres per hour (LPH).",
      "Take the litres you need in a day and divide by the hours the system will run.",
      "Not sure? Tell us how much water you use and we will suggest a size.",
    ],
  },
} as const;
