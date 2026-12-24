/** Homepage wording. {phone}, {count} and {lph} are filled in by the page. */
export const homeContent = {
  /**
   * One label for one action, everywhere. "Enquire now" is about the item in front of the visitor and
   * opens the form with it chosen. "Request a quote" is the general button.
   */
  actions: {
    enquire: "Enquire now",
    details: "View details",
    quote: "Request a quote",
  },
  hero: {
    h1: "RO plants and water softeners in Gandhinagar",
    lead: "We supply, install and service systems from 10\u00a0to\u00a050,000 litres per hour. We work with homes, businesses and industry in Ahmedabad and across Gujarat.",
    photoLabel: {
      title: "Water softener and media carbon filter",
      text: "1,500 litres each, from our completed projects",
    },
  },
  /** Wording chosen by the owner, 24 December 2026. All four are published by the business itself. */
  facts: [
    { icon: "clients", value: "500+", label: "Clients Served" },
    { icon: "experience", value: "15+ Years", label: "Industry Experience" },
    { icon: "quality", value: "ISO Certified", label: "Commitment to Quality" },
    { icon: "support", value: "Reliable", label: "After-Sales Support" },
  ],
  capacity: {
    heading: "Not sure which size you need?",
    /** For screen readers on the products page, where the page title does this job for everyone else. */
    plainHeading: "Compare by capacity",
    intro: "Move the marker to the water you need in one hour. Systems that cover it are marked in blue.",
    controlLabel: "Water you need per hour",
    decrease: "Smaller size",
    increase: "Larger size",
    axisLabel: "Litres per hour (LPH)",
    stripLabel: "Capacity in litres per hour (LPH)",
    /** Shown on every system that covers the chosen size, so colour is not the only sign. */
    matchTag: "Covers {lph} LPH",
    resultOne: "{count} system type covers {lph} LPH",
    resultMany: "{count} system types cover {lph} LPH",
    /** Added when both kinds of system match, because one does not replace the other. */
    resultMixed: "RO purifies water. A softener reduces hardness.",
    resultBetween: "Between our listed ranges. The next size, {name}, starts at {min} LPH.",
    resultNone: "No listed system covers this capacity. Tell us what you need and we will advise you.",
    cta: "Enquire about {lph} LPH",
    link: "Compare RO plants and softeners by capacity",
    /** What each category does, by its short name for links. Shown beside the capacity. */
    purposes: {
      "ro-water-purifier": "Purifies water",
      "water-softener": "Reduces hardness",
    } as Record<string, string>,
  },
  products: {
    heading: "Our products",
    intro:
      "Complete systems that we supply and install, from 10\u00a0to\u00a050,000 litres of water per hour (LPH).",
    link: "View all products",
  },
  services: {
    heading: "Our services",
    intro:
      "We sell, install, repair and maintain water systems in Gandhinagar, Ahmedabad and across Gujarat.",
    link: "View all services",
  },
  /**
   * Places we work for, all from the original site. `systems` are web addresses of products and services;
   * the first one is chosen in the form when the visitor presses "Enquire now".
   */
  industries: {
    heading: "Industries we serve",
    intro:
      "Water treatment for factories, hotels, hospitals, schools, offices and homes. Open yours to see which systems suit it.",
    systemsLabel: "Systems and services",
    formNote: "The form opens with {name}. You can change it there.",
    items: [
      {
        name: "Industry and manufacturing",
        text: "RO plants supply water for food, medicine, chemical and textile production. Softeners treat boiler and cooling tower water to help reduce scale.",
        systems: ["industrial-ro", "water-softener", "industrial-commercial-ro"],
        photo: {
          src: "/images/projects/softener-front-view.webp",
          alt: "Two blue pressure vessels with control valves and white pipework",
          caption: "Example system: 1,500 litre softener and carbon filter",
          ratio: 4 / 3,
          position: "55% 50%",
          phonePosition: "45% 40%",
        },
      },
      {
        name: "Hotels and restaurants",
        text: "Commercial RO purifies water for kitchens and dining rooms. A softener reduces hardness in water for the laundry.",
        systems: ["commercial-ro", "water-softener", "industrial-commercial-ro"],
        photo: {
          src: "/images/projects/ro-120-lph-cooler-150-litre.webp",
          alt: "Steel water cooler below a wall-mounted RO system",
          caption: "Example system: 120 LPH RO above a water cooler",
          phoneCaption: "Example system: 120 LPH RO, wall-mounted",
          ratio: 480 / 864,
          position: "50% 8%",
          phonePosition: "50% 3%",
        },
      },
      {
        name: "Hospitals and healthcare",
        text: "We can survey the site, plan the capacity and set up the RO plant. Preventive maintenance and annual contracts (AMC) are also available.",
        systems: ["industrial-commercial-ro", "commercial-ro"],
        photo: {
          src: "/images/projects/ro-100-lph.webp",
          alt: "Wall-mounted RO system with three blue filter housings in a steel frame",
          caption: "Example system: 100 LPH RO, wall-mounted",
          ratio: 480 / 864,
          position: "50% 25%",
          phonePosition: "50% 22%",
        },
      },
      {
        name: "Schools and colleges",
        text: "Many students drink water at break time, so the hourly capacity matters. Commercial RO covers 50 to 500 litres per hour.",
        systems: ["commercial-ro"],
        photo: {
          src: "/images/projects/ro-50-lph-cooler-80-litre.webp",
          alt: "RO system installed above a steel water cooler with two taps",
          caption: "Example system: 50 LPH RO with 80 litre water cooler",
          ratio: 3 / 4,
          position: "42% 40%",
          phonePosition: "50% 50%",
        },
      },
      {
        name: "Offices and shops",
        text: "A small office can use a 10 to 15 LPH purifier. Larger offices and shops can use commercial RO, from 50 to 500 LPH.",
        systems: ["commercial-ro", "residential-ro", "pressure-pump-service"],
        photo: {
          src: "/images/projects/ro-25-lph-cooler-40-litre.webp",
          alt: "Steel water cooler with two taps below an RO system",
          caption: "Example system: 25 LPH RO with 40 litre water cooler",
          ratio: 480 / 864,
          position: "50% 35%",
          phonePosition: "50% 28%",
        },
      },
      {
        name: "Homes and apartments",
        text: "A home RO purifier has its own storage tank. Apartment buildings can add a softener for hard water and a pump for low pressure.",
        systems: ["residential-ro", "water-softener", "pressure-pump-service"],
        photo: {
          src: "/images/projects/utc-ro-under-table.webp",
          alt: "RO unit and storage tank in the cabinet below a kitchen sink",
          caption: "Example system: under-table RO unit with storage tank",
          ratio: 480 / 864,
          position: "50% 100%",
          phonePosition: "50% 78%",
        },
      },
    ],
  },
  projects: {
    heading: "Completed projects",
    intro: "Photos from our own jobs: RO systems, water coolers, a water softener and a carbon filter.",
    link: "View all projects",
  },
  clients: {
    heading: "Our Clients",
    lead: "Trusted by leading organizations",
  },
  process: {
    heading: "How an installation works",
    intro: "The survey, tests and installation time depend on the system and your site.",
    steps: [
      {
        title: "Survey and water test",
        text: "For RO plants, we survey the site and plan the capacity. For softeners, we test the water for hardness.",
      },
      {
        title: "Sizing and quote",
        text: "We suggest a size for your use and prepare a quote.",
      },
      {
        title: "Installation",
        text: "Our technicians complete the plumbing, installation and commissioning on site.",
      },
      {
        title: "AMC and maintenance",
        text: "An AMC is available for servicing, filter changes and preventive checks.",
      },
    ],
  },
  why: {
    heading: "Why choose us",
    intro: "We sell, install and look after water systems from our shop in Sargasan, Gandhinagar.",
    points: [
      {
        icon: "company",
        title: "One company to call",
        text: "You deal with one company to buy, install, repair and maintain your system.",
      },
      {
        icon: "experience",
        title: "Working since 2009",
        text: "We have served more than 500 clients in Gandhinagar, Ahmedabad and across Gujarat.",
      },
      {
        icon: "sizing",
        title: "Help choosing the size",
        text: "You tell us how much water you use, and we suggest a suitable size.",
      },
      {
        icon: "technicians",
        title: "Trained technicians",
        text: "Our technicians install the system and set it up at your site.",
      },
      {
        icon: "quality",
        title: "Quality and warranty",
        text: "ISO certified quality. Warranty is available and depends on the product.",
      },
    ],
  },
  /** Questions people search for. No prices, no warranty length and no times: those depend on the job. */
  faq: {
    heading: "Questions about RO plants and water softeners",
    prompt: "Not answered here? Ask us directly.",
    items: [
      {
        question: "Do I need a water softener or an RO system?",
        answer:
          "A softener removes calcium and magnesium, the minerals that leave scale in pipes and boilers. An RO system also reduces other dissolved salts (TDS), so it is the usual choice for drinking water. Some sites need both. We can test your water for hardness first.",
        link: { label: "See our water softener plants", href: "/products/water-softener" },
      },
      {
        question: "What RO plant capacity (LPH) do I need?",
        answer:
          "Divide the litres you need in a day by the hours the plant will run. For example, 2,000 litres over 10 hours is 200 LPH (litres per hour). Our commercial RO systems cover 50 to 500 LPH, and our industrial RO plants cover 500 to 50,000 LPH.",
        link: { label: "Compare RO plants and softeners by capacity", href: "/products" },
      },
      {
        question: "How much does an RO plant or water softener cost?",
        answer:
          "The price depends on the capacity, your water quality, the type of system and the installation work. Tell us your location and roughly how much water you use, and we will prepare a quote.",
        link: { label: "Request a quote", href: "/request-a-quote" },
      },
      {
        question: "Do you install and repair systems outside Gandhinagar?",
        answer:
          "Yes. Our shop is in Sargasan, Gandhinagar, and we also work in Ahmedabad and across Gujarat. For a repair, call us with your town and the type of system.",
        link: { label: "View all services", href: "/services" },
      },
      {
        question: "When should RO filters be changed?",
        answer:
          "Look for slow flow, a change in taste or a rise in TDS. How soon depends on your water and how much you use. Sediment and carbon filters usually need changing before the RO membrane does.",
        link: { label: "RO repair and filter replacement", href: "/services/ro-water-purifier-service" },
      },
      {
        question: "What is an AMC for an RO system or softener?",
        answer:
          "An AMC (annual maintenance contract) is for servicing, filter changes and preventive checks. We offer it for RO systems and water softeners. Before you agree, ask us which visits and parts are included, and whether the RO membrane is covered.",
        link: { label: "RO plant installation and AMC", href: "/services/industrial-commercial-ro" },
      },
      {
        question: "Is there a warranty?",
        answer:
          "Warranty is available and depends on the product. Ask for the terms with your quote, and check which parts are covered.",
        link: { label: "Contact us", href: "/contact" },
      },
    ],
  },
  cta: {
    heading: "Get a quote for your water system",
    text: "Send your location and what you need. Leave the size blank if you are not sure.",
    /** Heading on a product or service page. */
    itemHeading: "Ask us about {name}",
    itemText: "Send your location and phone number. Leave the size blank if you are not sure.",
    whatsapp: "Or message us on WhatsApp",
  },
};
