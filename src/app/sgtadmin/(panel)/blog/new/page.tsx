import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { PostForm } from "@/components/admin/post-form";
import { listLinkGroups } from "@/lib/admin/link-groups";
import { getSettings } from "@/lib/site";

export const metadata = { title: "Add blog post" };

export default async function NewPostPage() {
  const [linkGroups, { companyName }] = await Promise.all([listLinkGroups(), getSettings()]);
  return (
    <>
      <AdminHeading
        title="Add a blog post"
        intro="A draft only needs a title. Before it goes live, add a summary, a text and a photo."
        back={{ label: "All posts", href: ADMIN_ROUTES.blog }}
      />
      <PostForm post={null} state="draft" linkGroups={linkGroups} companyName={companyName} />
    </>
  );
}
