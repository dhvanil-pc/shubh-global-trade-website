/** The groups the blog starts with, for the SQL of a new database. After that they are changed in the panel only. */
export const firstBlogCategories = [
  { slug: "ro-plants", name: "RO Plants" },
  { slug: "water-softeners", name: "Water Softeners" },
  { slug: "water-purifiers", name: "Water Purifiers" },
  { slug: "pressure-pumps", name: "Pressure Pumps" },
  { slug: "maintenance-amc", name: "Maintenance & AMC" },
  { slug: "buying-guides", name: "Buying Guides" },
].map((category, index) => ({
  id: `00000000-0000-4000-8000-0000000001${String(index + 1).padStart(2, "0")}`,
  ...category,
  sort_order: (index + 1) * 10,
}));
