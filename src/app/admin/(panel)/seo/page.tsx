import { AdminHeading } from "@/components/admin/admin-heading";
import { SeoManager } from "@/components/admin/seo-manager";
import { pageName } from "@/config/navigation";
import { savedPages } from "@/content/page-meta";
import { listPageSeo } from "@/lib/admin/queries";

export const metadata = { title: "SEO Settings" };

export default async function AdminSeoPage() {
  const stored = await listPageSeo();
  /** The fixed pages in the order of the menu. One without its own words yet shows the ones in use. */
  const pages = savedPages.map((saved) => ({
    ...(stored.find((page) => page.path === saved.path) ?? saved),
    name: pageName(saved.path),
  }));
  return (
    <>
      <AdminHeading
        title="SEO Settings"
        intro="The words people see when Google shows your pages. Google can need a few weeks to show a change. Each product and service has its own words on its Edit page."
      />
      <SeoManager pages={pages} />
    </>
  );
}
