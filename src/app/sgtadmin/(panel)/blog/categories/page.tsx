import { BlogCategoryManager } from "@/components/admin/blog-category-manager";
import { listBlogCategories, listPosts } from "@/lib/admin/queries";

export const metadata = { title: "Blog categories" };

export default async function AdminBlogCategoriesPage() {
  const [categories, posts] = await Promise.all([listBlogCategories(), listPosts()]);
  return (
    <BlogCategoryManager
      nextOrder={Math.min(9999, Math.max(0, ...categories.map(({ sortOrder }) => sortOrder)) + 10)}
      categories={categories.map((category) => {
        const inside = posts.filter(({ categoryId }) => categoryId === category.id);
        const live = inside.filter(({ isPublished, isDue }) => isPublished && isDue);
        return { ...category, postCount: inside.length, liveCount: live.length };
      })}
    />
  );
}
