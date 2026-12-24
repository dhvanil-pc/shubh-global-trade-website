import { AdminHeading } from "@/components/admin/admin-heading";
import { CategoryForm } from "@/components/admin/category-form";
import { listCategories, listProducts } from "@/lib/admin/queries";

export const metadata = { title: "Categories | Admin" };

export default async function AdminCategoriesPage() {
  const [categories, products] = await Promise.all([listCategories(), listProducts()]);
  return (
    <>
      <AdminHeading title="Categories" />
      <p className="mb-6 max-w-[60ch] text-slate">
        Products are grouped under these headings. A category appears on the website once it has a published
        product.
      </p>
      <div className="space-y-4">
        {categories.map((category) => (
          <CategoryForm
            key={category.id}
            category={category}
            productCount={products.filter((product) => product.categoryId === category.id).length}
          />
        ))}
        <CategoryForm key={`new-${categories.length}`} category={null} productCount={0} />
      </div>
    </>
  );
}
