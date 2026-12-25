import type { Faq } from "@/types/site";

/**
 * Questions people search for. No prices, no warranty length and no times: those depend on the job.
 * An answer starts with the short answer. After an empty line come the details, one point per paragraph.
 * The saved copy: the start content of the database, and what visitors see when it cannot be reached.
 */
export const savedFaqs: Faq[] = [
  {
    id: "00000000-0000-4000-8000-000000003001",
    question: "Do I need a water softener or an RO system?",
    answer:
      "For drinking water, usually an RO system. For scale in pipes and boilers, a softener.\n\nSome sites need both. A softener removes calcium and magnesium, the minerals that leave scale. An RO system also reduces other dissolved salts (TDS).\n\nWe can test your water for hardness first.",
    linkLabel: "See our water softener plants",
    linkHref: "/products/water-softener",
    sortOrder: 10,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003002",
    question: "What RO plant capacity (LPH) do I need?",
    answer:
      "Divide the litres you need in a day by the hours the plant will run.\n\nFor example, 2,000 litres over 10 hours is 200 LPH (litres per hour).\n\nOur commercial RO systems cover 50 to 500 LPH, and our industrial RO plants cover 500 to 50,000 LPH.",
    linkLabel: "Compare RO plants and softeners by capacity",
    linkHref: "/products",
    sortOrder: 20,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003003",
    question: "How much does an RO plant or water softener cost?",
    answer:
      "The price depends on the capacity, your water quality, the type of system and the installation work.\n\nTell us your location and roughly how much water you use, and we will prepare a quote.",
    linkLabel: "Request a quote",
    linkHref: "/request-a-quote",
    sortOrder: 30,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003004",
    question: "Do you install and repair systems outside Gandhinagar?",
    answer:
      "Yes. We also work in Ahmedabad and across Gujarat.\n\nOur shop is in Sargasan, Gandhinagar. For a repair, call us with your town and the type of system.",
    linkLabel: "View all services",
    linkHref: "/services",
    sortOrder: 40,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003005",
    question: "When should RO filters be changed?",
    answer:
      "When the flow gets slow, the taste changes or the TDS rises.\n\nHow soon that is depends on your water and how much you use. Sediment and carbon filters usually need changing before the RO membrane does.",
    linkLabel: "RO repair and filter replacement",
    linkHref: "/services/ro-water-purifier-service",
    sortOrder: 50,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003006",
    question: "What is an AMC for an RO system or softener?",
    answer:
      "An AMC (annual maintenance contract) is for servicing, filter changes and preventive checks.\n\nWe offer it for RO systems and water softeners. Before you agree, ask us which visits and parts are included, and whether the RO membrane is covered.",
    linkLabel: "RO plant installation and AMC",
    linkHref: "/services/industrial-commercial-ro",
    sortOrder: 60,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003007",
    question: "Is there a warranty?",
    answer:
      "Warranty is available and depends on the product.\n\nAsk for the terms with your quote, and check which parts are covered.",
    linkLabel: "Contact us",
    linkHref: "/contact",
    sortOrder: 70,
    isPublished: true,
  },
];
