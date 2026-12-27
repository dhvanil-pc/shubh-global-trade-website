import { pageName } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { SeoManager } from "@/components/admin/seo-manager";
import { savedPages } from "@/content/page-meta";
import { savedSettings } from "@/content/site-settings";
import { listItemSeo, listPageSeo, readSettings, readWebsiteSeo } from "@/lib/admin/queries";

export const metadata = { title: "SEO Settings" };

/** "?part=products&edit=ID" opens one entry. The product and service forms link to it. */
export default async function AdminSeoPage({ searchParams }: PageProps<"/sgtadmin/seo">) {
  const [{ part, edit }, stored, products, services, website, settings] = await Promise.all([
    searchParams,
    listPageSeo(),
    listItemSeo("products"),
    listItemSeo("services"),
    readWebsiteSeo(),
    readSettings(),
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
        website={website}
        companyName={(settings ?? savedSettings).companyName}
        start={{ part: [part].flat()[0], edit: [edit].flat()[0] }}
      />
    </>
  );
}
