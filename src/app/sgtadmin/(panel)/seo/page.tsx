import { pageName } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { SeoManager } from "@/components/admin/seo-manager";
import { savedPages } from "@/content/page-meta";
import { listItemSeo, listPageSeo, readWebsiteSeo } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";

export const metadata = { title: "SEO Settings" };

/** "?part=products&edit=ID" opens one entry. The forms of products, services and blog posts link to it. */
export default async function AdminSeoPage({ searchParams }: PageProps<"/sgtadmin/seo">) {
  const [{ part, edit }, stored, products, services, posts, website, { companyName }] = await Promise.all([
    searchParams,
    listPageSeo(),
    listItemSeo("products"),
    listItemSeo("services"),
    listItemSeo("blog_posts"),
    readWebsiteSeo(),
    getSettings(),
  ]);
  /** The fixed pages in the order of the menu. One without its own words yet shows the ones in use. */
  const pages = savedPages.map((saved) => ({
    ...(stored.find((page) => page.path === saved.path) ?? saved),
    name: pageName(saved.path),
  }));
  return (
    <>
      <AdminHeading
        title="SEO Settings"
        intro="What people see in Google and in a shared link. Google can take weeks to show a change."
      />
      <SeoManager
        pages={pages}
        products={products}
        services={services}
        posts={posts}
        website={website}
        companyName={companyName}
        start={{ part: [part].flat()[0], edit: [edit].flat()[0] }}
      />
    </>
  );
}
