import type { Catalog } from "@/types/catalog";

/**
 * Products and services from the original website.
 * Used in two places: to fill the database (`npm run seed:sql` writes supabase/seed.sql),
 * and as the saved copy shown when Supabase is not set up or cannot be reached.
 * Items with isPublished: false are drafts and never appear on the public site.
 */
export const catalogSeed: Catalog = {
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
        "Commercial RO plants purify 50 to 500 LPH (litres per hour). They work at 50 to 80 PSI, recover 50 to 75% of the feed water and use 0.5 to 2 kW.\n\nThe compact design saves space, and access points make maintenance easier.",
      images: [
        {
          src: "/images/products/commercial-ro-skid.webp",
          alt: "Commercial RO system with two blue filter vessels, pump and control panel on a steel frame",
          fit: "contain",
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
      seoTitle: "Commercial RO Plant 50-500 LPH | Shubh Global Trade",
      seoDescription:
        "Commercial RO plants from 50 to 500 LPH for restaurants, hotels, offices and schools. Check pressure, recovery and power figures, or ask for a quote.",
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
        "Industrial RO plants purify 500 to 50,000 LPH (litres per hour). They work at 150 to 300 PSI, recover 75 to 85% of the feed water and use 5 to 50 kW.\n\nPLC-based automation and stainless steel construction are available, and the plant can be configured for your process.",
      images: [
        {
          src: "/images/products/industrial-ro.webp",
          alt: "Industrial RO plant with stainless steel filter housings and membrane tubes",
          fit: "cover",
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
      seoTitle: "Industrial RO Plant 500-50,000 LPH, Ahmedabad & Gujarat",
      seoDescription:
        "Industrial RO plants from 500 to 50,000 LPH with PLC automation and stainless steel construction, for pharma, food, chemical and textile units in Gujarat.",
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
        "Ion exchange plants from 100 to 10,000 LPH that reduce water hardness, with automatic or manual regeneration.",
      description:
        "A water softener plant treats 100 to 10,000 LPH (litres per hour). Ion exchange removes calcium and magnesium ions, which reduces hardness. This helps reduce scale in pipes and equipment.\n\nRegeneration can be automatic or manual.",
      images: [
        {
          src: "/images/products/water-softener.webp",
          alt: "Three blue water softener vessels with white pipework",
          fit: "cover",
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
      seoTitle: "Water Softener Plant 100-10,000 LPH, Ahmedabad",
      seoDescription:
        "Ion exchange water softener plants from 100 to 10,000 LPH for boilers, cooling towers, hotels and housing societies in Ahmedabad and Gandhinagar.",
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
        "Residential RO purifiers produce 10 to 15 LPH (litres per hour). They have 6 to 8 stages, combine RO, UV and UF, and use 24 to 36 W.\n\nThe storage tank holds 8 to 12 litres, and an under-counter option is available.",
      images: [
        {
          src: "/images/projects/utc-ro-system.webp",
          alt: "White wall-mounted RO unit with a round storage tank",
          fit: "cover",
        },
        {
          src: "/images/services/ro-water-purifier.webp",
          alt: "RO water purifier with storage tank and tap",
          fit: "contain",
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
      seoTitle: "Home RO Water Purifier, RO+UV+UF | Shubh Global Trade",
      seoDescription:
        "Home RO water purifier with RO, UV and UF stages, an 8 to 12 litre tank and a TDS controller. Under-counter option for flats and houses in Gandhinagar.",
      sortOrder: 40,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000035",
      slug: "stp-etp-maintenance",
      name: "STP & ETP Maintenance",
      categoryId: null,
      serviceId: null,
      shortDescription:
        "Maintenance for sewage and effluent treatment plants with capacities from 10 to 1,000 KLD.",
      description:
        "We maintain sewage treatment plants (STP) and effluent treatment plants (ETP) from 10 to 1,000 KLD. KLD means kilolitres per day.",
      images: [
        {
          src: "/images/products/stp-etp.webp",
          alt: "Treatment tank at an effluent treatment plant",
          fit: "cover",
        },
      ],
      capacityLabel: "10 to 1,000 KLD",
      capacityMinLph: null,
      capacityMaxLph: null,
      features: [
        "Biological treatment",
        "Chemical treatment options",
        "Sludge management",
        "Odour control systems",
        "Regular monitoring and reporting",
        "Automated dosing systems",
        "Energy-efficient design",
      ],
      specifications: [
        {
          label: "Treatment capacity",
          value: "10 to 1,000 KLD",
        },
        {
          label: "Warranty",
          value: "Available, depends on the product",
        },
      ],
      applications: [
        "Residential complexes",
        "Commercial buildings",
        "Industrial facilities",
        "Hospitals and healthcare",
        "Educational institutions",
        "Hotels and resorts",
      ],
      seoTitle: "STP & ETP Maintenance in Gujarat | Shubh Global Trade",
      seoDescription:
        "Maintenance for sewage and effluent treatment plants from 10 to 1,000 KLD in Gujarat. Tell us your plant type, capacity and current condition for a quote.",
      sortOrder: 50,
      isPublished: false,
    },
    {
      id: "00000000-0000-4000-8000-000000000036",
      slug: "uv-water-purifier",
      name: "UV Water Purifiers",
      categoryId: null,
      serviceId: "00000000-0000-4000-8000-000000000021",
      shortDescription: "UV water purifiers from 10 to 100 LPM, with a lamp life of 9,000 to 12,000 hours.",
      description:
        "UV water purifiers treat 10 to 100 LPM (litres per minute). The UV dose is listed as 30,000 µW/cm².\n\nThe listed lamp life is 9,000 to 12,000 hours. The unit uses 25 to 40 W.",
      images: [
        {
          src: "/images/products/uv-purifier.webp",
          alt: "UV water purifier with an illuminated tank",
          fit: "cover",
        },
      ],
      capacityLabel: "10 to 100 LPM",
      capacityMinLph: null,
      capacityMaxLph: null,
      features: [
        "UV disinfection",
        "No chemicals added",
        "Low energy consumption",
        "Compact wall-mount design",
      ],
      specifications: [
        {
          label: "Flow rate",
          value: "10 to 100 LPM",
        },
        {
          label: "UV intensity",
          value: "30,000 µW/cm²",
        },
        {
          label: "Lamp life",
          value: "9,000 to 12,000 hours",
        },
        {
          label: "Power consumption",
          value: "25 to 40 watts",
        },
        {
          label: "Warranty",
          value: "Available, depends on the product",
        },
      ],
      applications: [
        "Residential homes",
        "Offices and workplaces",
        "Restaurants and cafes",
        "Water refilling stations",
        "Healthcare facilities",
        "Educational institutions",
      ],
      seoTitle: "UV Water Purifier 10-100 LPM | Shubh Global Trade",
      seoDescription:
        "UV water purifiers for flow rates from 10 to 100 litres per minute. Check lamp life and power use, then ask us which size suits your water supply.",
      sortOrder: 60,
      isPublished: false,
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
        "We sell and install RO water purifiers for homes and offices.\n\nFilter replacement and repairs are also available. You can also choose an annual maintenance contract (AMC).",
      images: [
        {
          src: "/images/services/ro-water-purifier.webp",
          alt: "RO water purifier with a storage tank",
          fit: "contain",
        },
      ],
      includes: ["RO installation", "RO purifier sales", "Filter replacement", "RO repair", "AMC support"],
      suitedFor: ["Homes", "Offices"],
      seoTitle: "RO Service in Gandhinagar: Repair, Filters & AMC",
      seoDescription:
        "RO water purifier service for homes and offices in Gandhinagar: installation, repair, filter replacement and AMC. Call or WhatsApp to book a visit.",
      sortOrder: 10,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000022",
      slug: "industrial-commercial-ro",
      name: "Industrial & Commercial RO",
      shortDescription:
        "Site survey, RO plant installation and annual service for factories, hospitals and hotels.",
      description:
        "We survey your site, plan the capacity and set up the RO plant. The service covers commercial and industrial installations.\n\nPreventive maintenance and annual maintenance contracts (AMC) are available after installation.",
      images: [
        {
          src: "/images/products/commercial-ro-skid.webp",
          alt: "RO system on a steel frame with a pump, control panel, two cartridge filters and two blue pressure vessels",
          fit: "contain",
        },
        {
          src: "/images/projects/frame-mounted-ro-on-site.webp",
          alt: "Frame-mounted RO system installed on site",
          fit: "cover",
        },
      ],
      includes: [
        "Capacity planning and site survey",
        "Commercial RO plant setup",
        "Industrial RO installation",
        "Preventive maintenance",
        "Annual maintenance contracts (AMC)",
      ],
      suitedFor: ["Factories", "Hospitals", "Hotels", "Large commercial premises"],
      seoTitle: "RO Plant Installation, Maintenance & AMC, Ahmedabad",
      seoDescription:
        "Site survey, capacity planning, installation, preventive maintenance and annual contracts for commercial and industrial RO plants in Ahmedabad and Gujarat.",
      sortOrder: 20,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000023",
      slug: "water-softener-service",
      name: "Water Softener Sales & Service",
      shortDescription: "Hardness testing, softener sizing, installation, resin replacement and AMC.",
      description:
        "We test your water for hardness and size the softener. Our technicians then install and commission it.\n\nWe also replace resin, service softeners and provide annual maintenance contracts (AMC).",
      images: [
        {
          src: "/images/products/water-softener.webp",
          alt: "Three blue softener vessels connected by white pipework",
          fit: "cover",
        },
      ],
      includes: [
        "Hardness testing",
        "Softener sales and sizing",
        "Installation and commissioning",
        "Resin replacement",
        "Service and AMC",
      ],
      suitedFor: [],
      seoTitle: "Water Softener Service & Resin Replacement, Ahmedabad",
      seoDescription:
        "Water softener service in Ahmedabad and Gandhinagar: hardness testing, sizing, installation, resin replacement, repair and annual maintenance contracts.",
      sortOrder: 30,
      isPublished: true,
    },
    {
      id: "00000000-0000-4000-8000-000000000024",
      slug: "pressure-pump-service",
      name: "Pressure Pump Sales & Service",
      shortDescription:
        "Pump selection, sales, installation, repair and spare parts for homes and buildings.",
      description:
        "We help you select a pressure pump, then supply and install it.\n\nWe also repair pumps, supply spare parts and provide maintenance support.",
      images: [
        {
          src: "/images/services/pressure-pump.webp",
          alt: "Horizontal pressure pump with a blue pressure tank",
          fit: "contain",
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
      seoTitle: "Pressure Pump Sales & Repair in Gandhinagar, Ahmedabad",
      seoDescription:
        "Pressure pump selection, sales, installation, repair and spare parts for homes, apartments and commercial buildings in Gandhinagar and Ahmedabad.",
      sortOrder: 40,
      isPublished: true,
    },
  ],
};
