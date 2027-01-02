import { labels } from "@/content/labels";
import { productContent, SPEC_NOTE } from "@/content/product-page";

/** Wording for the inner pages and the footer. {company}, {place}, {phone} and {email} come from Website Settings in the admin panel. */
export const pageContent = {
  about: {
    h1: "Water treatment in Gujarat since 2009",
    lead: "{company} supplies, installs and services water treatment systems from its shop in {place}. We are a GeM registered seller.",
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
  specNote: SPEC_NOTE,
  products: {
    h1: "RO plants, water softeners and pressure pumps",
    intro:
      "Water treatment systems for homes, businesses and industry in Ahmedabad, Gandhinagar and across Gujarat, from 10 to 50,000 LPH (litres of water per hour).",
    helpHeading: "Not sure which capacity you need?",
    helpText:
      "Tell us where the system will be used and roughly how much water you need. We will help you choose a size.",
    /* Start from what the visitor sees (the owner approved this idea on 2 January 2027). Each row shows only while its product is on the website. */
    signs: {
      heading: "Not sure which one you need?",
      intro: "Start from what you see. Each line leads to the system that usually helps. A water test decides.",
      items: [
        {
          title: "White marks on taps, tiles and the geyser",
          text: "This is usually hard water. A water softener takes out the hardness that leaves the scale.",
          slug: "water-softener",
        },
        {
          title: "Drinking water tastes salty or odd",
          text: "Too many dissolved salts (TDS) can cause this. A water test shows if an RO purifier is the answer.",
          slug: "residential-ro",
        },
        {
          title: "Weak flow in the shower or on the top floor",
          text: "Often the pressure in the pipes is too low. A pressure pump raises it.",
          slug: "pressure-pump",
        },
        {
          title: "Many people need drinking water every day",
          text: "For a school, hotel, hospital or office. A commercial RO system is sized in litres per hour.",
          slug: "commercial-ro",
        },
        {
          title: "A factory needs treated water for its process",
          text: "For boilers, cooling towers and production lines. An industrial RO plant is planned after a site survey.",
          slug: "industrial-ro",
        },
      ],
    },
  },
  services: {
    h1: "Water treatment services in Ahmedabad and Gandhinagar",
    intro:
      "We sell, install, repair and maintain RO systems, water softeners and pressure pumps, also elsewhere in Gujarat. Annual maintenance contracts (AMC) are available for RO systems and softeners.",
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
    h1: "Our RO and water softener work",
    intro:
      "RO systems, water coolers, a water softener and filters that we installed in Gujarat. Capacity is shown in LPH (litres per hour) where we have it.",
  },
  blog: {
    h1: "Water Treatment Guides & Insights",
    intro:
      "Practical advice on RO plants, water softeners, water quality and maintenance for homes and businesses across Gujarat.",
    listHeading: "All articles",
    search: "Search articles",
    searchButton: "Search",
    clearSearch: "Clear search",
    categories: "Categories",
    allCategories: "All articles",
    found: "{count} articles",
    foundOne: "1 article",
    foundFor: "for “{q}”",
    foundIn: "in {category}",
    noneHeading: "No articles found",
    none: "Try fewer or other words, for example “softener” or “filter”, or look at all articles.",
    noneAsk: "You can also ask us directly. Call us or send a WhatsApp message.",
    showAll: "Show all articles",
    pages: "Pages of the blog",
    previous: "Previous",
    next: "Next",
    /** After the title in Google, from the second page on. */
    pageTitle: "Page {page}",
    emptyHeading: "No articles to read right now",
    empty:
      "Please look in again a little later. Until then, our questions page has short answers about choosing an RO system, testing your water, looking after filters and solving low water pressure.",
    emptyLink: "Read the questions and answers",
    /** One article. */
    contents: "In this article",
    contactHeading: "Ask about your water",
    contactText: "Tell us the place and the problem, and we will suggest what suits it.",
    helpHeading: "Need help with {name}?",
    helpHeadingGeneral: "Need help with your water?",
    helpText: "Send us the place, the number of people and your water report if you have one.",
    /** Filled in when a reader writes from an article. */
    whatsappMessage: "Hello, I read your article “{title}” and have a question.",
    faqs: "Questions about this topic",
    /** Under the article: every website it links to. */
    sources: "Sources",
    itemsHeading: "Related products and services",
    moreHeading: "Related articles",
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
    h1: labels.quoteHeading,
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
  footer: "RO plants, water softeners and pressure pumps for Ahmedabad, Gandhinagar and all of Gujarat.",
  /** Shown where the seller number helps a government office find us. */
  gem: { label: "GeM registered seller", idLabel: "GeM seller ID" },
  /** Headings of every service page. */
  service: {
    questions: "Questions about this service",
    about: "Service Overview",
    suitedFor: "Suitable for",
    includes: "What we do",
  },
  product: productContent,
} as const;
