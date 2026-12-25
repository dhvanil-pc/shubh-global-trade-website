import Link from "next/link";
import { BottomNav, SideNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/layout/logo";
import { PageTransition } from "@/components/shared/page-transition";
import { ADMIN_NAME } from "@/config/navigation";
import { ROUTES } from "@/config/routes";
import { countNewEnquiries } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getSettings } from "@/lib/site";

/** Pages inside also call requireAdmin() through their data functions, so this is not the only check. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const [newEnquiries, { hiddenMenus }] = await Promise.all([
    countNewEnquiries(),
    getSettings(),
    requireAdmin(),
  ]);
  return (
    <div className="group/panel lg:grid lg:min-h-dvh lg:grid-cols-[15rem_minmax(0,1fr)]">
      <header className="on-navy bg-navy text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <Link
          href={ROUTES.admin}
          aria-label={`${ADMIN_NAME}, go to the dashboard`}
          className="flex min-h-17 shrink-0 items-center gap-3 px-5 lg:gap-2.5 lg:border-b lg:border-navy-line"
        >
          <Logo isOnDark priority className="h-9 lg:h-8" />
          <span className="border-l border-sky pl-3 leading-tight font-semibold whitespace-nowrap lg:pl-2.5 lg:text-[0.9375rem]">
            {ADMIN_NAME}
          </span>
        </Link>
        <SideNav newEnquiries={newEnquiries} hiddenMenus={hiddenMenus} />
      </header>
      <PageTransition>
        <main className="min-w-0 bg-mist px-5 pt-6 pb-28 group-has-data-save-bar/panel:pb-10 md:px-8 lg:px-10 lg:pt-9 lg:pb-16">
          <div className="mx-auto max-w-[70rem]">{children}</div>
        </main>
      </PageTransition>
      <BottomNav newEnquiries={newEnquiries} hiddenMenus={hiddenMenus} />
    </div>
  );
}
