/** Wording for the inner pages and the footer. {company}, {place}, {phone} and {email} come from Website Settings in the admin panel. */
export const pageContent = {
  about: {
    h1: "Water treatment in Gujarat since 2009",
    lead: "{company} supplies, installs and services water treatment systems from {place}.",
    storyHeading: "Who we are",
    story: [
      "{company} has more than 15 years of experience in water treatment. We have served over 500 clients in Gandhinagar, Ahmedabad and across Gujarat.",
      "We work with homes, offices, hospitals, schools, hotels, commercial units and industry. Our range covers residential, commercial and industrial RO systems, water softening plants and pressure pumps.",
      "Our technicians size and install each system on site. We also provide repairs, spare parts, filter changes and annual maintenance contracts (AMC).",
    ],
    mission:
      "To provide innovative, reliable, and sustainable water treatment solutions that enhance the quality of life for our customers and protect the environment.",
    vision:
      "To be the leading water purification company recognised for excellence in service, innovation, and commitment to clean water accessibility.",
    values: [
      {
        title: "Quality commitment",
        text: "We test water for hardness before we size a softener.",
      },
      {
        title: "Customer focus",
        text: "We ask how much water you use before we suggest a size.",
      },
    ],
  },
  /** Shown under every table of figures. */
  specNote:
    "These figures are a guide. The final specification depends on your water and your site, and is given in your quote.",
  products: {
    h1: "RO plants and water softeners by capacity",
    intro:
      "Systems for homes, businesses and industry, from 10 to 50,000 LPH. LPH means litres per hour, the amount of water a system treats in one hour.",
    helpHeading: "Not sure which capacity you need?",
    helpText:
      "Tell us where the system will be used and roughly how much water you need. We will help you choose a size.",
  },
  services: {
    h1: "RO and water softener services in Gujarat",
    intro:
      "Sales, installation, repair and maintenance for RO systems, water softeners and pressure pumps. Annual maintenance contracts (AMC) are available for RO systems and softeners.",
    support: [
      {
        title: "Professional installation",
        text: "Sizing, plumbing and commissioning on site.",
      },
      {
        title: "AMC and maintenance",
        text: "Annual maintenance contracts for servicing, filter changes and preventive checks.",
      },
      {
        title: "Repairs and spares",
        text: "Fault finding, repairs and spare parts for RO systems, softeners and pumps.",
      },
    ],
  },
  projects: {
    h1: "Completed RO and water softener projects",
    intro:
      "RO systems, water coolers, a water softener and filters from our own jobs. Capacity is shown in LPH (litres per hour) where we have it.",
  },
  contact: {
    h1: "Contact {company}",
    intro: "Call, message us on WhatsApp or send the form. You can also visit our shop in {place}.",
    formHeading: "Send us a message",
    detailsHeading: "Contact details",
    hoursHeading: "When we are open",
    mapHeading: "See our shop on the map",
    mapNote: 'Our location appears on Google Maps as "Shubh Aqua Service".',
  },
  quote: {
    h1: "Enquire or request a quote",
    intro: "Tell us what you need and where you need it. We may call you to confirm the details.",
    afterHeading: "What happens next",
    afterSteps: [
      "We read your request and contact you if we need more details.",
      "We arrange a site survey or water test if the system needs one.",
      "We prepare a quote. Price, installation time and warranty depend on the product and your site.",
    ],
    privacyNote: "We use these details only to respond to your enquiry. Read our privacy policy.",
    helper: {
      heading: "How to estimate your capacity",
      text: "Divide the litres you need in a day by the hours the system will run. For example, 2,000 litres over 10 hours is 200 LPH. If you are not sure, leave it blank and we will help you choose a size.",
    },
  },
  faqs: {
    h1: "Questions about RO, softeners and pumps",
    intro: "Short answers about choosing, sizing, running and looking after a water system.",
  },
  privacy: {
    h1: "Privacy policy",
    intro: "This page explains what happens to the details you send through this website.",
    sections: [
      {
        heading: "What the forms collect",
        body: "The forms ask for your name, phone number and what you need. The quote form also asks for the location. You can add your email address, company name and the capacity you want. To limit spam, the server keeps your connection's address in memory for a few minutes.",
      },
      {
        heading: "Why we collect it",
        body: "We use your details to answer your enquiry, prepare a quote and arrange a visit if you ask for one.",
      },
      {
        heading: "How your message reaches us",
        body: "Form messages are stored in our database, which is run by Supabase, a hosting provider. Only our staff can read them there. A copy can also be sent to our business inbox by Resend, an email delivery provider. Both process the details in your message only to store or deliver it.",
      },
      {
        heading: "Website content and staff login",
        body: "Supabase also stores the content of this website and manages the login of our staff. Visitors do not need an account.",
      },
      {
        heading: "Tracking and maps",
        body: "This website does not use advertising trackers or analytics. The Google map on the contact page loads only if you press the button to show it. Google then receives your connection details.",
      },
      {
        heading: "Correcting or deleting your details",
        body: "To ask for a copy, correction or deletion of your details, email {email} or call {phone}. Tell us the name and phone number or email address you used in the form.",
      },
    ],
  },
  notFound: {
    h1: "Page not found",
    text: "The page may have moved, or the address may be wrong. Go to our products or contact us for help.",
  },
  footer:
    "RO plants, water softeners and pressure pumps for Gandhinagar, Ahmedabad and Gujarat. GeM registered seller.",
  /** Headings and fixed sentences of every product page. Everything about one product comes from SGT Admin. */
  /** The same for every service page. */
  service: {
    about: "Service Overview",
    suitedFor: "Suitable for",
    includes: "What we do",
  },
  product: {
    about: "Product Overview",
    places: "Where it is used",
    models: "Product Range",
    features: "Key Features",
    specifications: "Technical Specifications",
    support: "Installation and support",
    related: "Related products",
    projects: "See completed projects",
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
  },
} as const;
