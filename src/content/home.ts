import { labels } from "@/content/labels";

/** Homepage wording. {company}, {phone}, {place}, {count} and {lph} are filled in by the page. */
export const homeContent = {
  actions: labels.actions,
  hero: {
    /** The one line above the name of the homepage; the owner asked for it, 31 December 2026. */
    welcome: "Welcome to {company}",
    h1: "RO Plants and Water Softeners in Ahmedabad and Gandhinagar",
    lead: "Serving Gujarat since 2009, we supply, install and service water treatment systems from 10\u00a0to\u00a050,000 litres per hour for homes, businesses and industries.",
  },
  /** Points chosen by the owner, 24 December 2026; GeM was moved to the front of its point when they asked to highlight it, 30 December 2026. */
  facts: [
    { icon: "clients", value: "500+", label: "Clients Served" },
    { icon: "experience", value: "15+ Years", label: "Industry Experience" },
    { icon: "government", value: "GeM Registered", label: "Seller, ISO Certified" },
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
    /** Shown on every system that covers the chosen size, so colour is not the only sign. */
    matchTag: "Covers {lph} LPH",
    resultOne: "{count} system type covers {lph} LPH",
    resultMany: "{count} system types cover {lph} LPH",
    /** Added when both kinds of system match, because one does not replace the other. */
    resultMixed: "RO purifies water. A softener reduces hardness.",
    resultBetween: "Between our listed ranges. The next size, {name}, starts at {min} LPH.",
    resultNone: "No listed system covers this capacity. Tell us what you need and we will advise you.",
    cta: "Enquire about {lph} LPH",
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
    intro: "Water treatment for factories, hotels, hospitals, schools, offices and homes.",
    items: [
      {
        name: "Industry and manufacturing",
        icon: "factory",
        text: "RO plants supply water for food, medicine, chemical and textile production. Softeners treat boiler and cooling tower water to help reduce scale.",
        systems: ["industrial-ro", "water-softener", "industrial-commercial-ro"],
        photo: {
          src: "/images/industries/ro-plant-food-factory-utility-area.webp",
          alt: "Steel pipework leading to an RO plant and storage tanks in a factory",
          caption: "Illustration",
          ratio: 4 / 5,
          position: "50% 50%",
          phonePosition: "50% 47%",
        },
      },
      {
        name: "Hotels and restaurants",
        icon: "hotel",
        text: "Commercial RO purifies water for kitchens and dining rooms. A softener reduces hardness in water for the laundry.",
        systems: ["commercial-ro", "water-softener", "industrial-commercial-ro"],
        photo: {
          src: "/images/industries/ro-water-hotel-kitchen.webp",
          alt: "Cook filling a steel pot in a hotel kitchen, below a water filter unit",
          caption: "Illustration",
          ratio: 4 / 5,
          position: "45% 50%",
          phonePosition: "50% 41%",
        },
      },
      {
        name: "Hospitals and healthcare",
        icon: "hospital",
        text: "We can survey the site, plan the capacity and set up the RO plant. Preventive maintenance and annual contracts (AMC) are also available.",
        systems: ["industrial-commercial-ro", "commercial-ro"],
        photo: {
          src: "/images/industries/ro-drinking-water-hospital-corridor.webp",
          alt: "Nurse filling a cup at a water cooler with an RO unit above it, in a hospital corridor",
          caption: "Illustration",
          ratio: 4 / 5,
          position: "50% 50%",
          phonePosition: "50% 30%",
        },
      },
      {
        name: "Schools and colleges",
        icon: "school",
        text: "Many students drink water at break time, so the hourly capacity matters. Commercial RO covers 50 to 500 litres per hour.",
        systems: ["commercial-ro"],
        photo: {
          src: "/images/industries/school-drinking-water-ro-cooler.webp",
          alt: "Student filling a steel bottle at a school water cooler with an RO unit above it",
          caption: "Illustration",
          ratio: 4 / 5,
          position: "45% 50%",
          phonePosition: "50% 36%",
        },
      },
      {
        name: "Offices and shops",
        icon: "office",
        text: "A small office can use a 10 to 15 LPH purifier. Larger offices and shops can use commercial RO, from 50 to 500 LPH.",
        systems: ["commercial-ro", "residential-ro", "pressure-pump-service"],
        photo: {
          src: "/images/industries/office-pantry-ro-water-purifier.webp",
          alt: "Man filling a glass from a water purifier in an office pantry",
          caption: "Illustration",
          ratio: 4 / 5,
          position: "45% 50%",
          phonePosition: "50% 40%",
        },
      },
      {
        name: "Homes and apartments",
        icon: "home",
        text: "A home RO purifier has its own storage tank. Apartment buildings can add a softener for hard water and a pump for low pressure.",
        systems: ["residential-ro", "water-softener", "pressure-pump-service"],
        photo: {
          src: "/images/industries/home-drinking-water-ro-purifier.webp",
          alt: "Woman and boy at a table with a jug of water, and a water purifier on the wall behind",
          caption: "Illustration",
          ratio: 4 / 5,
          position: "50% 50%",
          phonePosition: "50% 45%",
        },
      },
    ],
  },
  projects: {
    heading: "Our work",
    intro: "RO systems, water coolers, a softener and filters we have installed. All photos are our own.",
    link: "View all work",
  },
  clients: {
    heading: "Our Clients",
    lead: "Trusted by businesses and institutions across Gujarat.",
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
    /** The short version on product and service pages. */
    detailHeading: "Why choose {company}",
    proof: "500+ clients served, 15+ years of experience, ISO certified and a GeM registered seller.",
    intro:
      "We sell, install and look after water systems from our shop in {place}. Government offices can buy from us on GeM.",
    /** Homepage only: verified figures (docs/source-facts.md), then four short benefits. */
    highlights: [
      { value: "15+ Years", label: "Since 2009" },
      { value: "500+", label: "Clients served" },
      { value: "ISO", label: "Certified quality" },
      { value: "GeM", label: "Registered seller" },
    ],
    benefits: [
      {
        icon: "company",
        title: "One company to call",
        text: "Buy, install, repair and maintain in one place.",
      },
      { icon: "sizing", title: "Help with sizing", text: "Tell us your water use and we suggest a size." },
      {
        icon: "technicians",
        title: "Trained technicians",
        text: "We install and set up the system at your site.",
      },
      {
        icon: "support",
        title: "After-sales support",
        text: "Servicing, filter changes and repairs. AMC available.",
      },
    ],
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
      {
        icon: "government",
        title: "GeM registered",
        text: "We are a registered seller on GeM, the Government e-Marketplace. Seller ID: {gemId}.",
      },
    ],
  },
  /** The questions themselves are in the database (saved copy: src/content/faqs.ts). */
  faq: {
    heading: "Questions about RO plants and water softeners",
    promptTitle: "Still have a question?",
    prompt: "Call or message us about your water, your site or your system.",
    hoursLabel: "Opening hours",
    all: "View all questions",
  },
  cta: {
    heading: "Get a quote for your water system",
    text: "Send your location and what you need. Leave the size blank if you are not sure.",
    /** Heading on a product or service page. */
    itemHeading: "Ask us about {name}",
    itemText:
      "Send your location and phone number, and a water report if you have one. Leave the size blank if you are not sure.",
    whatsapp: "Or message us on WhatsApp",
    /** The first words of the WhatsApp message from a product or service page. */
    whatsappItem: "Hi, I would like details of {name}.",
  },
};
