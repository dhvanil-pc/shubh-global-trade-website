import { pageName } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { SeoManager } from "@/components/admin/seo-manager";
import { savedPages } from "@/content/page-meta";
import { savedSettings } from "@/content/site-settings";
import { listItemSeo, listPageSeo, readSettings, readWebsiteSeo } from "@/lib/admin/queries";

export const metadata = { title: "SEO Settings" };

export default async function AdminSeoPage() {
  const [stored, products, services, website, settings] = await Promise.all([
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
        intro="The words and pictures people see when Google shows your pages or someone shares a link. Google can need a few weeks to show a change."
      />
      <SeoManager
        pages={pages}
        products={products}
        services={services}
        website={website}
        companyName={(settings ?? savedSettings).companyName}
      />
    </>
  );
}
