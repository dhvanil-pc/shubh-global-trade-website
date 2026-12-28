import type { Catalog } from "@/types/catalog";

/**
 * Products and services from the original website.
 * Used in two places: to fill the database (`npm run seed:sql` writes supabase/seed.sql),
 * and as the saved copy shown when Supabase is not set up or cannot be reached.
 * Items with isPublished: false are drafts and never appear on the public site.
 */
export const catalogSeed: Catalog = {
  models: [],
  categories: [
    {
      id: "00000000-0000-4000-8000-000000000011",
      slug: "ro-water-purifier",
      name: "RO Systems",
      description: "RO systems for homes, businesses and industry, from 10 to 50,000 LPH.",
      sortOrder: 10,
    },
    {
      id: "00000000-0000-4000-8000-000000000012",
      slug: "water-softener",
      name: "Water Softener",
      description: "Ion exchange plants that reduce hardness.",
      sortOrder: 20,
    },
    {
      id: "00000000-0000-4000-8000-000000000013",
      slug: "pressure-pump",
      name: "Pressure Pumps",
      description: "Pressure boosting pumps for homes and buildings.",
      sortOrder: 30,
    },
  ],
  products: [
    {
      id: "00000000-0000-4000-8000-000000000031",
      slug: "commercial-ro",
      name: "Commercial RO Systems",
      categoryId: "00000000-0000-4000-8000-000000000011",
      serviceId: "00000000-0000-4000-8000-000000000022",
      shortDescription:
        "RO systems from 50 to 500 LPH for restaurants, hotels, offices, schools and healthcare facilities.",
      description:
        "A commercial RO plant gives your restaurant, hotel, office, school or clinic its own purified water for drinking and cooking.\n\nThe water passes through several filtering stages and an RO membrane, which reduces dissolved salts (TDS). The unit is compact, easy to reach for maintenance, and has auto shut-off protection.\n\nSizes run from 50 to 500 litres per hour (LPH). If you need more than 500 LPH, look at our industrial RO plants.",
      images: [
        {
          src: "/images/products/commercial-ro-plant-steel-frame.webp",
          alt: "Commercial RO plant with two blue pressure vessels, filters and a pump on a steel frame",
          fit: "cover",
        },
        {
          src: "/images/projects/ro-100-lph.webp",
          alt: "100 LPH RO system, wall-mounted",
          fit: "cover",
        },
        {
          src: "/images/projects/frame-mounted-ro-on-site.webp",
          alt: "Frame-mounted RO system, on site",
          fit: "cover",
        },
      ],
      capacityLabel: "50 to 500 LPH",
      capacityMinLph: 50,
      capacityMaxLph: 500,
      features: [
        "Multi-stage filtration",
        "Energy-efficient operation",
        "Smart monitoring with alerts",
        "Easy maintenance access points",
        "Compact, space-saving design",
        "Auto shut-off protection",
        "Food-grade materials",
      ],
      specifications: [
        {
          label: "Output range",
          value: "50 to 500 LPH",
        },
        {
          label: "Operating pressure",
          value: "50 to 80 PSI",
        },
        {
          label: "Recovery rate",
          value: "50 to 75%",
        },
        {
          label: "Power consumption",
          value: "0.5 to 2 kW",
        },
        {
          label: "Warranty",
          value: "Available, depends on the product",
        },
      ],
      applications: [
        "Restaurants and cafes",
        "Hotels and resorts",
        "Corporate offices",
        "Educational institutions",
        "Healthcare facilities",
        "Retail establishments",
      ],
      capacityOptions: [],
      faqs: [
        {
          question: "What size do I need?",
          answer:
            "Divide the litres you use in a day by the hours the system will run. For example, 2,000 litres over 10 hours needs 200 LPH.",
        },
        {
          question: "Will some water be rejected?",
          answer:
            "Yes, as with any RO system. The listed recovery is 50 to 75%, so from 100 litres fed in you get about 50 to 75 litres of purified water.",
        },
        {
          question: "What will it cost to run?",
          answer:
            "Mainly electricity (0.5 to 2 kW listed), replacement filters and membranes, and servicing. How often parts need changing depends on your water and daily use.",
        },
        {
          question: "Should my water be tested first?",
          answer:
            "It helps. Dissolved salts (TDS) and hardness affect which system and pre-treatment suit you. We can test your water for hardness.",
        },
        {
          question: "Who looks after it after installation?",
          answer:
            "We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available.",
        },
        {
          question: "How are price and warranty decided?",
          answer:
            "The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote.",
        },
      ],
      seoTitle: "Commercial RO Plant 50-500 LPH, Gandhinagar & Ahmedabad",
      seoDescription:
        "Commercial RO plants from 50 to 500 LPH for restaurants, hotels, offices and schools in Gandhinagar and Ahmedabad. See pressure, recovery and power figures.",
      sortOrder: 10,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000032",
      slug: "industrial-ro",
      name: "Industrial RO Plants",
      categoryId: "00000000-0000-4000-8000-000000000011",
      serviceId: "00000000-0000-4000-8000-000000000022",
      shortDescription:
        "Automated RO plants from 500 to 50,000 LPH for manufacturing, processing and power generation.",
      description:
        "We manufacture, install and service industrial RO plants from 500 to 50,000 LPH, also in common sizes such as 1,000 and 2,000 LPH. The plant supplies treated water for production, processing or power generation from your own site.\n\nPLC-based controls mean less manual watching, and the plant can be configured to suit your process. Stainless steel construction is available.\n\nThe right design depends on your source water, the water quality your process needs and the hours the plant runs each day. We survey the site before we plan the capacity.",
      images: [
        {
          src: "/images/products/industrial-ro-plant-stainless-steel-skid.webp",
          alt: "Industrial RO plant on a stainless steel frame, with a technician at the control panel",
          fit: "cover",
          focus: "left",
        },
      ],
      capacityLabel: "500 to 50,000 LPH",
      capacityMinLph: 500,
      capacityMaxLph: 50000,
      features: [
        "Fully automated control systems",
        "Real-time monitoring and alerts",
        "Customisable configurations",
        "High recovery rate, up to 85%",
        "Stainless steel construction",
        "PLC-based automation",
        "Remote monitoring capability",
      ],
      specifications: [
        {
          label: "Output range",
          value: "500 to 50,000 LPH",
        },
        {
          label: "Operating pressure",
          value: "150 to 300 PSI",
        },
        {
          label: "Recovery rate",
          value: "75 to 85%",
        },
        {
          label: "Power consumption",
          value: "5 to 50 kW",
        },
        {
          label: "Warranty",
          value: "Available, depends on the product",
        },
      ],
      applications: [
        "Pharmaceutical manufacturing",
        "Food and beverage",
        "Chemical processing",
        "Power generation",
        "Electronics manufacturing",
        "Textiles",
      ],
      capacityOptions: [],
      faqs: [
        {
          question: "Can the plant be built around our process?",
          answer:
            "Yes. It can be configured for your process. Tell us what the water is for, how much you need and where it comes from.",
        },
        {
          question: "How much water is rejected?",
          answer:
            "The listed recovery is 75 to 85%, so from 100 litres fed in you get about 75 to 85 litres of purified water. The actual figure depends on your water.",
        },
        {
          question: "What affects the running cost?",
          answer:
            "Electricity (5 to 50 kW listed, by plant size), pre-treatment chemicals or media where needed, membrane and filter replacement, and servicing.",
        },
        {
          question: "Should my water be tested first?",
          answer:
            "It helps. Dissolved salts (TDS) and hardness affect which system and pre-treatment suit you. We can test your water for hardness.",
        },
        {
          question: "Who looks after it after installation?",
          answer:
            "We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available.",
        },
        {
          question: "How are price and warranty decided?",
          answer:
            "The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote.",
        },
      ],
      seoTitle: "Industrial RO Plant Manufacturer in Ahmedabad & Gandhinagar",
      seoDescription:
        "Manufacturer of industrial RO plants from 500 to 50,000 LPH in Gujarat, with PLC automation, for pharma, food, chemical and textile units. Installation and AMC.",
      sortOrder: 20,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000033",
      slug: "water-softener",
      name: "Water Softening Plants",
      categoryId: "00000000-0000-4000-8000-000000000012",
      serviceId: "00000000-0000-4000-8000-000000000023",
      shortDescription:
        "Water softeners for homes, housing societies and industry, from 100 to 10,000 LPH, automatic or manual.",
      description:
        "Hard water leaves white scale in pipes, geysers, boilers and equipment. A water softener plant takes out calcium and magnesium, the minerals that cause it, so there is less scale to deal with.\n\nIt works by ion exchange. The water passes through resin that holds back the hardness, and salt water then cleans the resin in a cycle called regeneration. This can be automatic or manual.\n\nA water softener for home use treats the water for the bathrooms, the geyser and the washing machine, so less scale builds up in them. Softeners also suit housing societies, hotels, laundries, boilers and cooling towers.\n\nA softener does not purify drinking water; for that, choose an RO system.",
      images: [
        {
          src: "/images/products/water-softener-plant-blue-vessels.webp",
          alt: "Water softener plant with two blue vessels, control valves and a white salt tank",
          fit: "cover",
          focus: "left",
        },
        {
          src: "/images/projects/softener-front-view.webp",
          alt: "Installed softener vessels with automatic control valves",
          fit: "cover",
        },
      ],
      capacityLabel: "100 to 10,000 LPH",
      capacityMinLph: 100,
      capacityMaxLph: 10000,
      features: [
        "Ion exchange process",
        "Removes calcium and magnesium ions",
        "Helps reduce scale in pipes",
        "Used for boiler feed water",
        "Automatic regeneration cycles",
        "Simple operation and maintenance",
        "Digital control valve",
        "Salt-saving technology",
      ],
      specifications: [
        {
          label: "Capacity",
          value: "100 to 10,000 LPH",
        },
        {
          label: "Process",
          value: "Ion exchange",
        },
        {
          label: "Regeneration",
          value: "Automatic or manual",
        },
        {
          label: "Salt consumption",
          value: "0.3 to 0.5 kg/litre",
        },
        {
          label: "Warranty",
          value: "Available, depends on the product",
        },
      ],
      applications: [
        "Boiler feed water",
        "Cooling tower makeup",
        "Hotels and laundries",
        "Residential complexes",
        "Industrial processes",
        "Car wash facilities",
      ],
      capacityOptions: [],
      faqs: [
        {
          question: "Is softened water safe to drink?",
          answer:
            "A softener is for scale, not purification. It does not make unsafe water drinkable. For drinking water, ask about an RO system.",
        },
        {
          question: "Will it remove scale that is already there?",
          answer:
            "It mainly stops new hardness from reaching your pipes and equipment. Heavy existing scale may need separate cleaning.",
        },
        {
          question: "What are the running costs?",
          answer:
            "Salt for regeneration, the water used in that cycle, and servicing. The amounts depend on how hard your water is and how much you use.",
        },
        {
          question: "What size do I need?",
          answer:
            "It depends on your peak water flow and hardness. Tell us your daily use; we can test your water for hardness first.",
        },
        {
          question: "Who looks after it after installation?",
          answer:
            "We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available.",
        },
        {
          question: "How are price and warranty decided?",
          answer:
            "The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote.",
        },
      ],
      seoTitle: "Water Softener for Home & Industry, Ahmedabad & Gandhinagar",
      seoDescription:
        "Water softeners for homes, housing societies, hotels, boilers and industry in Ahmedabad and Gandhinagar. Ion exchange plants from 100 to 10,000 LPH.",
      sortOrder: 30,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000034",
      slug: "residential-ro",
      name: "Residential RO Systems",
      categoryId: "00000000-0000-4000-8000-000000000011",
      serviceId: "00000000-0000-4000-8000-000000000021",
      shortDescription:
        "RO purifiers of 10 to 15 LPH with 6 to 8 stages and a storage tank, for homes and small offices.",
      description:
        "A home RO water purifier gives you purified drinking water from its own tap, with 8 to 12 litres kept ready in a storage tank.\n\nIt combines RO, UV and UF stages, and a TDS controller lets the mineral level be adjusted to suit your water. It shuts off by itself when the tank is full and shows when filters need changing.\n\nIt is compact and can go under the kitchen counter, which suits flats and small kitchens.",
      images: [
        {
          src: "/images/projects/utc-ro-system.webp",
          alt: "White wall-mounted RO unit with a round storage tank",
          fit: "cover",
        },
        {
          src: "/images/products/under-counter-home-ro-purifier-kitchen.webp",
          alt: "Drinking water tap at a kitchen sink, with a compact RO purifier in the cabinet below",
          fit: "cover",
        },
        {
          src: "/images/projects/utc-ro-under-table.webp",
          alt: "RO unit fitted under a kitchen sink",
          fit: "cover",
        },
      ],
      capacityLabel: "10 to 15 LPH",
      capacityMinLph: 10,
      capacityMaxLph: 15,
      features: [
        "Multiple stages (RO+UV+UF)",
        "Under-counter option",
        "Storage tank (8 to 12 litres)",
        "TDS controller for mineral adjustment",
        "Elegant tap design",
        "Auto shut-off when the tank is full",
        "Filter change indicators",
        "Space-saving, compact design",
      ],
      specifications: [
        {
          label: "Purification capacity",
          value: "10 to 15 LPH",
        },
        {
          label: "Storage tank",
          value: "8 to 12 litres",
        },
        {
          label: "Stages",
          value: "6 to 8",
        },
        {
          label: "Power consumption",
          value: "24 to 36 watts",
        },
        {
          label: "Warranty",
          value: "Available, depends on the product",
        },
      ],
      applications: [
        "Homes",
        "Apartments and flats",
        "Small offices",
        "Guest houses",
        "Studio apartments",
        "Retirement homes",
      ],
      capacityOptions: [],
      faqs: [
        {
          question: "Will it keep useful minerals in the water?",
          answer:
            "The system has a TDS controller, which lets the mineral level be adjusted to suit your water.",
        },
        {
          question: "How do I know when to change filters?",
          answer:
            "The purifier has filter change indicators. How soon they need changing depends on your water and daily use.",
        },
        {
          question: "Can it be fitted under the kitchen counter?",
          answer:
            "Yes, an under-counter option is available. Tell us about your kitchen space and we will suggest the fitting.",
        },
        {
          question: "Does an RO purifier waste water?",
          answer:
            "Some water goes to the drain while the RO membrane works. The amount depends on your water; ask us when you enquire.",
        },
        {
          question: "Who looks after it after installation?",
          answer:
            "We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available.",
        },
        {
          question: "How are price and warranty decided?",
          answer:
            "The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote.",
        },
      ],
      seoTitle: "Home RO Water Purifier, Gandhinagar & Ahmedabad",
      seoDescription:
        "Home RO water purifier with RO, UV and UF stages, an 8 to 12 litre tank and a TDS controller. Under-counter option for homes in Gandhinagar and Ahmedabad.",
      sortOrder: 40,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000035",
      slug: "pressure-pump",
      name: "Pressure Pumps",
      categoryId: "00000000-0000-4000-8000-000000000013",
      serviceId: "00000000-0000-4000-8000-000000000024",
      shortDescription:
        "Pressure booster pumps for homes, apartments and commercial buildings where water reaches the taps too slowly.",
      description:
        "A pressure booster pump pushes water to the taps and showers when the roof tank is too low to do it by itself. This is common on the floor just below the tank.\n\nTell us about your building and where the pressure is low. We help you choose a pump, then supply and install it.",
      images: [
        {
          src: "/images/services/pressure-booster-pump-terrace-installation.webp",
          alt: "Technician connecting a pressure booster pump with a blue tank on a terrace",
          fit: "cover",
        },
      ],
      capacityLabel: null,
      capacityMinLph: null,
      capacityMaxLph: null,
      features: [
        "Raises low water pressure at taps and showers",
        "Helps on the floor just below the roof tank",
        "For homes, apartments and commercial buildings",
        "Repair and spare parts available",
      ],
      specifications: [
        {
          label: "Warranty",
          value: "Available, depends on the product",
        },
      ],
      applications: ["Homes", "Apartments", "Commercial buildings"],
      capacityOptions: [],
      faqs: [],
      seoTitle: "Pressure Booster Pumps for Homes, Gandhinagar & Ahmedabad",
      seoDescription:
        "Pressure booster pumps for low water pressure in homes, apartments and commercial buildings in Gandhinagar and Ahmedabad. We help you choose, supply and install.",
      sortOrder: 50,
      isPublished: true,
    },
  ],
  services: [
    {
      id: "00000000-0000-4000-8000-000000000021",
      slug: "ro-water-purifier-service",
      name: "RO Water Purifier Sales & Service",
      shortDescription:
        "RO purifier sales, installation, filter replacement, repair and AMC for homes and offices.",
      description:
        "We sell, install and repair RO water purifiers for homes and offices. We also repair other makes, such as Kent, Aquaguard and Livpure.\n\nCall us when the water flow is slow, the taste has changed, the purifier leaks or the TDS has gone up. We find the fault, change filters and repair the unit.\n\nAn annual maintenance contract (AMC) is also available, for servicing, filter changes and preventive checks. Ask which visits and parts are included.\n\nWe visit homes and offices in Gandhinagar, for example in Sargasan, Kudasan and Vavol, and in Ahmedabad, for example in Bopal.",
      images: [
        {
          src: "/images/services/ro-water-purifier-filter-replacement.webp",
          alt: "Technician changing a filter in an open home RO water purifier",
          fit: "cover",
          focus: "right",
        },
      ],
      includes: ["RO installation", "RO purifier sales", "Filter replacement", "RO repair", "AMC support"],
      suitedFor: ["Homes", "Offices"],
      seoTitle: "RO Service in Gandhinagar and Ahmedabad: Repair & AMC",
      seoDescription:
        "RO service and repair in Gandhinagar (Sargasan, Kudasan, Vavol) and Ahmedabad (Bopal): filters, installation and AMC. Kent, Aquaguard, Livpure and other makes.",
      sortOrder: 10,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000022",
      slug: "industrial-commercial-ro",
      name: "Industrial & Commercial RO Sales & Service",
      shortDescription:
        "Site survey, RO plant installation and annual service for factories, hospitals and hotels.",
      description:
        "We survey your site, plan the capacity and install commercial and industrial RO plants.\n\nAfter installation we can look after the plant with servicing, filter changes and preventive checks. This can be arranged as an annual maintenance contract (AMC).\n\nIs your present plant giving less water, or is the TDS rising? Tell us its capacity and what has changed.",
      images: [
        {
          src: "/images/services/ro-plant-maintenance-service.webp",
          alt: "Technician turning a valve beside a pressure gauge on an RO plant",
          fit: "cover",
          focus: "left",
        },
        {
          src: "/images/projects/frame-mounted-ro-on-site.webp",
          alt: "Frame-mounted RO system installed on site",
          fit: "cover",
        },
      ],
      includes: [
        "Capacity planning and site survey",
        "Commercial and industrial RO installation",
        "Preventive maintenance",
        "Annual maintenance contracts (AMC)",
      ],
      suitedFor: ["Factories", "Hospitals", "Hotels", "Large commercial premises"],
      seoTitle: "RO Plant Installation & AMC, Ahmedabad & Gandhinagar",
      seoDescription:
        "Site survey, capacity planning, installation, preventive maintenance and annual contracts for commercial and industrial RO plants in Ahmedabad and Gandhinagar.",
      sortOrder: 20,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000023",
      slug: "water-softener-service",
      name: "Water Softener Sales & Service",
      shortDescription: "Water hardness testing, softener sizing, installation, resin replacement and AMC.",
      description:
        "We supply water softeners for homes, housing societies, hotels and industry. We test your water for hardness, size the softener to your daily use, and install and commission it.\n\nIf scale is coming back, the softener may need salt, a service or new resin. We service softeners, replace resin and provide annual maintenance contracts (AMC).",
      images: [
        {
          src: "/images/services/water-softener-plant-valve-service.webp",
          alt: "Water softener with two blue vessels, control valves and a white salt tank, and a technician at the valve",
          fit: "cover",
          // Keeps the salt tank and both vessels in view where a frame is narrower than the photo.
          focus: "left",
        },
      ],
      includes: [
        "Hardness testing",
        "Softener sales and sizing",
        "Installation and commissioning",
        "Resin replacement",
        "Service and AMC",
      ],
      suitedFor: ["Homes", "Housing societies", "Hotels and laundries", "Industry"],
      seoTitle: "Water Softener Service, Ahmedabad & Gandhinagar",
      seoDescription:
        "Water softener service in Ahmedabad and Gandhinagar: hardness testing, sizing, installation, resin replacement, servicing and AMC for homes and industry.",
      sortOrder: 30,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000024",
      slug: "pressure-pump-service",
      name: "Pressure Pump Sales & Service",
      shortDescription:
        "Pressure booster pumps for homes and buildings: selection, sales, installation, repair and spare parts.",
      description:
        "A pressure pump, also called a pressure booster pump, helps when water reaches taps and showers too slowly, for example on the floor just below the roof tank.\n\nWe help you choose a pump for your home or building, then supply and install it. We also repair pumps, supply spare parts and provide maintenance support.",
      images: [
        {
          src: "/images/services/pressure-booster-pump-terrace-installation.webp",
          alt: "Technician connecting a pressure booster pump with a blue tank on a terrace",
          fit: "cover",
        },
      ],
      includes: [
        "Pump selection guidance",
        "Pressure pump sales",
        "Professional installation",
        "Repair and spare parts",
        "Maintenance support",
      ],
      suitedFor: ["Homes", "Apartments", "Commercial buildings"],
      seoTitle: "Pressure Pump Sales & Repair, Gandhinagar & Ahmedabad",
      seoDescription:
        "Pressure booster pumps for homes, apartments and commercial buildings in Gandhinagar and Ahmedabad: selection, sales, installation, repair and spare parts.",
      sortOrder: 40,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000025",
      slug: "amc-contract",
      name: "AMC Contract",
      shortDescription:
        "Yearly maintenance for RO systems and water softeners: servicing, filter changes and preventive checks.",
      description:
        "An AMC (annual maintenance contract) is a yearly contract to look after your RO system or water softener. It is for servicing, filter changes and preventive checks.\n\nWe offer it for home RO purifiers, commercial and industrial RO plants, and water softeners.\n\nAsk which visits and parts are included. Tell us which system you have, its capacity and where it is installed.",
      images: [
        {
          src: "/images/services/amc-contract-ro-plant-check.webp",
          alt: "Technician with a white helmet turning a valve on an RO plant with blue filter housings",
          fit: "cover",
          focus: "right",
        },
      ],
      includes: ["Scheduled servicing", "Filter changes", "Preventive checks"],
      suitedFor: ["Homes", "Offices", "Housing societies", "Hotels", "Hospitals", "Factories"],
      seoTitle: "AMC for RO & Water Softeners, Ahmedabad & Gandhinagar",
      seoDescription:
        "Annual maintenance contract (AMC) for RO systems and water softeners in Gandhinagar and Ahmedabad: servicing, filter changes and preventive checks.",
      sortOrder: 50,
      isPublished: true,
    },
  ],
};
