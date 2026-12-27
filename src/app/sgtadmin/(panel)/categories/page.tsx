import { CategoryManager } from "@/components/admin/category-manager";
import { listCategories, listProducts } from "@/lib/admin/queries";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const [categories, products] = await Promise.all([listCategories(), listProducts()]);
  return (
    <CategoryManager
      categories={categories}
      nextOrder={Math.min(9999, Math.max(0, ...categories.map((category) => category.sortOrder)) + 10)}
      products={products.map(({ id, slug, name, image, categoryId, isPublished }) => ({
        id,
        slug,
        name,
        image,
        categoryId,
        isPublished,
      }))}
    />
  );
}
