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
      "For drinking water, usually an RO system. For scale in pipes and boilers, a softener.\n\nA softener removes the minerals that leave scale. An RO system also reduces dissolved salts (TDS). Some sites need both.\n\nWe can test your water for hardness first.",
    linkLabel: "See our water softener plants",
    linkHref: "/products/water-softener",
    sortOrder: 10,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003002",
    question: "What RO plant capacity (LPH) do I need?",
    answer:
      "Divide the litres you need in a day by the hours the plant will run.\n\nExample: 2,000 litres in 10 hours is 200 LPH (litres per hour).\n\nCommercial RO covers 50 to 500 LPH. Industrial RO covers 500 to 50,000 LPH.",
    linkLabel: null,
    linkHref: null,
    sortOrder: 20,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003003",
    question: "How much does an RO plant or water softener cost?",
    answer:
      "It depends on the size, your water, the system and the installation work.\n\nSend us your location and water use, and we will prepare a quote.",
    linkLabel: "Request a quote",
    linkHref: "/request-a-quote",
    sortOrder: 30,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003004",
    question: "Do you install and repair systems outside Gandhinagar?",
    answer:
      "Yes. We also work in Ahmedabad and across Gujarat.\n\nFor a repair, call us with your town and type of system.",
    linkLabel: "View all services",
    linkHref: "/services",
    sortOrder: 40,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003005",
    question: "When should RO filters be changed?",
    answer:
      "When the flow gets slow, the taste changes or the TDS rises.\n\nHow often depends on your water and use. Sediment and carbon filters usually go before the RO membrane.",
    linkLabel: "RO repair and filter replacement",
    linkHref: "/services/ro-water-purifier-service",
    sortOrder: 50,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003006",
    question: "What is an AMC for an RO system or softener?",
    answer:
      "An AMC (annual maintenance contract) is for servicing, filter changes and preventive checks.\n\nWe offer it for RO systems and softeners. Ask which visits and parts are included.",
    linkLabel: "About our AMC",
    linkHref: "/services/amc-contract",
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
  {
    id: "00000000-0000-4000-8000-000000003019",
    question: "Do you repair Kent, Aquaguard and Livpure RO purifiers?",
    answer:
      "Yes. We repair and service RO purifiers of other makes too, such as Kent, Aquaguard and Livpure. These brands belong to other companies.\n\nWe visit homes and offices in Gandhinagar, for example in Sargasan, Kudasan and Vavol, and in Ahmedabad, for example in Bopal.\n\nTell us the make, the model and what is wrong. A photo on WhatsApp helps.",
    linkLabel: "RO repair and filter replacement",
    linkHref: "/services/ro-water-purifier-service",
    sortOrder: 75,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003008",
    question: "What TDS level needs an RO purifier?",
    answer:
      "RO is usually chosen when the water has more than 500 mg of dissolved salts per litre (TDS).\n\nThe Indian drinking water standard, IS 10500, gives 500 mg per litre as the acceptable limit. It permits up to 2,000 only where there is no other source.\n\nTDS shows salts, not germs, so a low reading alone does not mean that water is safe to drink.",
    linkLabel: "See home RO purifiers",
    linkHref: "/products/residential-ro",
    sortOrder: 80,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003009",
    question: "What are the signs of hard water?",
    answer:
      "White marks on taps and tiles, scale in the geyser, and soap that does not lather well.\n\nHard water also narrows pipes over time and leaves scale in boilers and washing machines. A hardness test shows how hard the water is, and we can do this for you.",
    linkLabel: "Softener testing, sizing and service",
    linkHref: "/services/water-softener-service",
    sortOrder: 90,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003018",
    question: "Which water softener do I need for my home, flat or bathroom?",
    answer:
      "It depends on how hard your water is and how much water your home uses.\n\nThe softener treats the water for the bathrooms, the geyser and the washing machine, so less scale builds up in them. It does not purify drinking water. For that, choose a home RO purifier.\n\nTell us if it is for the whole home or one bathroom, and the number of people. We can test your water for hardness first. The price depends on the size and the installation work.",
    linkLabel: "See our water softeners",
    linkHref: "/products/water-softener",
    sortOrder: 95,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003021",
    question: "I use borewell water. Is it hard?",
    answer:
      "Often, yes, but only a test shows how hard.\n\nThe Central Ground Water Board measured a hardness of 430 to 550 mg per litre in shallow groundwater of Gandhinagar district in May 2017. The acceptable limit for drinking water in IS 10500 is 200.\n\nWe can test your water and tell you if a softener, an RO system or both make sense.",
    linkLabel: "Softener testing, sizing and service",
    linkHref: "/services/water-softener-service",
    sortOrder: 97,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003010",
    question: "Is softened water safe to drink?",
    answer:
      "A softener is for scale, not for purifying water. It does not make unsafe water drinkable.\n\nFor drinking water, ask about an RO system. Many sites use a softener for the whole building and a separate RO for drinking.",
    linkLabel: null,
    linkHref: null,
    sortOrder: 100,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003011",
    question: "What is the difference between a commercial and an industrial RO plant?",
    answer:
      "Mainly the size, the pressure and the controls.\n\nOur commercial RO systems give 50 to 500 LPH and suit restaurants, hotels, offices, schools and clinics.\n\nOur industrial RO plants give 500 to 50,000 LPH, work at a higher pressure and have automated (PLC) controls. They suit factories and processing units.",
    linkLabel: "See industrial RO plants",
    linkHref: "/products/industrial-ro",
    sortOrder: 110,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003012",
    question: "How much water does an RO plant reject?",
    answer:
      "It depends on the plant and your water. Our commercial systems recover 50 to 75%, and our industrial plants 75 to 85%.\n\nSo from 100 litres fed into a commercial system, about 50 to 75 litres come out purified and the rest goes to the drain.\n\nReject water holds more salts. It is often used for washing floors or flushing toilets.",
    linkLabel: null,
    linkHref: null,
    sortOrder: 120,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003013",
    question: "What does it cost to run an RO plant?",
    answer:
      "Mainly electricity, new filters and membranes, and servicing.\n\nHow much depends on the plant size, your water and the hours it runs. High TDS and hardness wear the membrane sooner, which is why some sites need a softener or other treatment before the RO.",
    linkLabel: null,
    linkHref: null,
    sortOrder: 130,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003014",
    question: "What do I need at my site for an RO plant?",
    answer:
      "A water supply, an electricity point, a drain for the reject water, and space for the plant and a storage tank.\n\nThe plant also needs room around it for changing filters. We look at all of this in the site survey.",
    linkLabel: "Site survey and RO plant installation",
    linkHref: "/services/industrial-commercial-ro",
    sortOrder: 140,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003015",
    question: "Should my water be tested before I buy?",
    answer:
      "Yes, it helps. TDS and hardness decide which system suits you and whether the water needs treatment before the RO.\n\nWe can test your water for hardness. If you already have a water report, send it to us on WhatsApp.",
    linkLabel: null,
    linkHref: null,
    sortOrder: 150,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003016",
    question: "My water pressure is low. Will a pressure pump help?",
    answer:
      "Often, yes, when the tank is too low to push water to the taps. This is common on the floor just below the roof tank.\n\nIf only one tap is slow, check it first for scale or a blocked filter. Tell us the number of floors and bathrooms, and we will help you choose a pump.",
    linkLabel: "Pressure pump sales and repair",
    linkHref: "/services/pressure-pump-service",
    sortOrder: 160,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003020",
    question: "Can one pressure pump serve the whole house?",
    answer:
      "Yes, if it is chosen for it. What counts is how many taps and showers run at the same time.\n\nThe pump usually stands beside the roof tank and pushes water to all the taps below it. For an apartment building, tell us the number of floors and flats.",
    linkLabel: "Pressure pump sales and repair",
    linkHref: "/services/pressure-pump-service",
    sortOrder: 165,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003022",
    question: "How do I get an AMC for my RO plant or softener?",
    answer:
      "Call us or send the form with the make, the capacity, the age and the place of your system.\n\nWe look at its condition and tell you which visits and parts the contract would include, before you decide.",
    linkLabel: "About our AMC",
    linkHref: "/services/amc-contract",
    sortOrder: 168,
    isPublished: true,
  },
  {
    id: "00000000-0000-4000-8000-000000003017",
    question: "Can a government office or school buy through GeM?",
    answer:
      "Yes. We are a registered seller on GeM, the Government e-Marketplace.\n\nOur seller ID is S7JQ260013985316. Send us your requirement with the capacity and the place, and we will tell you what we can offer.",
    linkLabel: "Contact us",
    linkHref: "/contact",
    sortOrder: 170,
    isPublished: true,
  },
];
