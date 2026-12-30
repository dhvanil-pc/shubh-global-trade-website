import { productPath, ROUTES, servicePath } from "@/config/routes";

/**
 * The pages of the two cities we work in most. Each one says something the other cannot: where we are, what the
 * water is like there according to an official source, and what people there ask us for. A page for another
 * place only makes sense with facts of its own; never copy one of these and change the name.
 * {phone} and {place} come from Website Settings.
 */
export interface CityContent {
  path: string;
  /** Name of the city, as in "Areas we serve" in Website Settings. */
  city: string;
  h1: string;
  intro: string;
  local: { heading: string; text: string[] };
  work: { heading: string; intro: string; items: { title: string; text: string; href: string }[] };
  water: {
    heading: string;
    text: string[];
    figures: { value: string; label: string }[];
    source: { label: string; href: string };
  };
  questions: { heading: string; items: { question: string; answer: string }[] };
  cta: { heading: string; text: string };
}

export const gandhinagar: CityContent = {
  path: ROUTES.gandhinagar,
  city: "Gandhinagar",
  h1: "RO plants and water softeners in Gandhinagar",
  intro:
    "Our shop is in {place}. We supply, install, repair and look after water systems for homes, offices and institutions in the city.",
  local: {
    heading: "Visit our shop in {place}",
    text: [
      "You can come to the shop, tell us about your water and talk through the system before you decide.",
      "We visit homes and offices in Gandhinagar, for example in Sargasan, Kudasan and Vavol, to install purifiers, change filters and find faults.",
      "Among our clients are Gandhinagar Police and Bapu College (Bapu Gujarat Knowledge Village). Government offices and schools can also buy from us through GeM, the Government e-Marketplace.",
    ],
  },
  work: {
    heading: "What we do in Gandhinagar",
    intro: "From one purifier in a kitchen to an RO plant for a campus.",
    items: [
      {
        title: "RO purifier service at home",
        text: "Filter changes, leaks, slow flow and rising TDS, also for Kent, Aquaguard, Livpure and other makes.",
        href: servicePath("ro-water-purifier-service"),
      },
      {
        title: "RO for schools and offices",
        text: "Commercial RO from 50 to 500 LPH for drinking water at busy times.",
        href: productPath("commercial-ro"),
      },
      {
        title: "Softeners for flats and societies",
        text: "Less scale in geysers, taps and pipes. We test the hardness first.",
        href: productPath("water-softener"),
      },
      {
        title: "Pumps for low water pressure",
        text: "For the floor just below the roof tank, where water reaches the shower too slowly.",
        href: servicePath("pressure-pump-service"),
      },
    ],
  },
  water: {
    heading: "What the groundwater is like",
    text: [
      "In May 2017 the Central Ground Water Board measured the shallow groundwater of Gandhinagar district. The dissolved salts (TDS) were about twice the acceptable limit for drinking water, and the water was hard.",
      "Deeper borewells differ more from place to place, so one figure cannot speak for your house. Test your own water before you choose a system.",
    ],
    figures: [
      { value: "1,072 to 1,090", label: "TDS in mg per litre. The acceptable limit in IS 10500 is 500." },
      { value: "430 to 550", label: "Hardness in mg per litre. The acceptable limit in IS 10500 is 200." },
    ],
    source: {
      label: "Central Ground Water Board, report on Gandhinagar district",
      href: "https://cgwb.gov.in/old_website/AQM/NAQUIM_REPORT/Gujarat/GANDHINAGAR.pdf",
    },
  },
  questions: {
    heading: "Questions from Gandhinagar",
    items: [
      {
        question: "Can I see you before I buy an RO plant or a softener?",
        answer:
          "Yes. Visit our shop in {place} during opening hours.\n\nBring your water report if you have one, or a photo of the place where the system will stand. That makes it easier to suggest a size.",
      },
      {
        question: "Which parts of Gandhinagar do you visit for RO service?",
        answer:
          "Sargasan, Kudasan and Vavol, for example.\n\nFor another sector or village, call {phone} with your address and the make of your purifier, and we will tell you if we can come.",
      },
      {
        question: "I use borewell water. Do I need an RO system or a softener?",
        answer:
          "Often both, for different jobs. The RO system is for drinking water, the softener for the bathrooms, the geyser and the washing machine.\n\nA test shows which one you need. If the hardness is low, you do not need a softener. If the TDS is low, ask us about other ways to treat your drinking water.",
      },
      {
        question: "How can a government office in Gandhinagar buy from you?",
        answer:
          "Through GeM, the Government e-Marketplace, where we are a registered seller.\n\nCall us with the capacity and the place before you place the order, so that the system suits your water and your site.",
      },
    ],
  },
  cta: {
    heading: "Ask about a system in Gandhinagar",
    text: "Tell us your sector or area and what you need. Leave the size blank if you are not sure.",
  },
};

export const ahmedabad: CityContent = {
  path: ROUTES.ahmedabad,
  city: "Ahmedabad",
  h1: "Water treatment plants and RO service in Ahmedabad",
  intro:
    "We build, install and maintain RO plants and water softeners for factories, hotels, hospitals, offices and homes in Ahmedabad.",
  local: {
    heading: "How we work in Ahmedabad",
    text: [
      "Our shop is in {place}, and our technicians come to your site in Ahmedabad. You do not need to visit us to get a quote.",
      "For an RO plant we survey the site, look at your source water and plan the capacity. For a softener we test the water for hardness and size it to your daily use.",
      "We also visit homes and offices for purifier service, for example in Bopal. A photo of your present system on WhatsApp helps us prepare the visit.",
    ],
  },
  work: {
    heading: "What we do in Ahmedabad",
    intro: "From 10 litres per hour for a kitchen to 50,000 for a production line.",
    items: [
      {
        title: "Industrial RO plants",
        text: "500 to 50,000 LPH with PLC controls, for pharma, food, chemical and textile units.",
        href: productPath("industrial-ro"),
      },
      {
        title: "RO for hotels, hospitals and offices",
        text: "Site survey, installation, preventive maintenance and yearly contracts.",
        href: servicePath("industrial-commercial-ro"),
      },
      {
        title: "Softeners for boilers and buildings",
        text: "100 to 10,000 LPH for boiler feed water, cooling towers, laundries and housing societies.",
        href: productPath("water-softener"),
      },
      {
        title: "Maintenance contracts (AMC)",
        text: "Yearly servicing, filter changes and preventive checks for RO systems and softeners.",
        href: servicePath("amc-contract"),
      },
    ],
  },
  water: {
    heading: "Narmada water or borewell water?",
    text: [
      "Much depends on where your water comes from. The Ahmedabad Urban Development Authority (AUDA) writes that people in Bopal, Ghuma and Shela used groundwater with a high TDS until piped Narmada water reached them.",
      "Some buildings and factories use borewell or tanker water beside piped water, and then the TDS can change. Ask your society or plant manager which sources are in use, and test the water where the system will stand.",
    ],
    figures: [
      {
        value: "1,600 to 2,200",
        label: "TDS in mg per litre of the groundwater used in Bopal, Ghuma and Shela before that.",
      },
      { value: "500", label: "The acceptable TDS limit in mg per litre for drinking water, IS 10500." },
    ],
    source: {
      label: "AUDA, Urban Planning and Development Practices",
      href: "https://www.auda.org.in/uploads/Urban-Planning-and-Development-Practices-of-AUDA.pdf",
    },
  },
  questions: {
    heading: "Questions from Ahmedabad",
    items: [
      {
        question: "Do you make industrial RO plants, or only sell them?",
        answer:
          "We manufacture, install and service industrial RO plants, from 500 to 50,000 LPH.\n\nTell us what the water is for, the litres you need in a day and the hours the plant will run.",
      },
      {
        question: "Your shop is in Gandhinagar. Who comes to Ahmedabad?",
        answer:
          "Our technicians. They install the system on site, and they also do servicing and repairs.\n\nWhen you call, tell us your area and the type of system.",
      },
      {
        question: "My building gets Narmada water. Do I still need an RO purifier?",
        answer:
          "Not always. RO is usually chosen when the TDS is above 500 mg per litre.\n\nIf your building adds borewell or tanker water, the TDS may be higher than you expect. Test the water at your own tap first, and ask us if you are not sure what the reading means.",
      },
      {
        question: "Can you take over the service of an RO plant that another company installed?",
        answer:
          "Ask us. Send the capacity, a photo of the plant and what has changed, for example less water or a rising TDS.\n\nWe look at the plant first and then tell you what it needs.",
      },
    ],
  },
  cta: {
    heading: "Ask about a system in Ahmedabad",
    text: "Tell us your area and what you need. Leave the size blank if you are not sure.",
  },
};

export const CITIES = [ahmedabad, gandhinagar];
