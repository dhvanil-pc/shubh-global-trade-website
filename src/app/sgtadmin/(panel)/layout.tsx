import { cookies } from "next/headers";
import Link from "next/link";
import { ADMIN_NAME, ADMIN_ROUTES, MENU_COOKIE } from "@/config/admin";
import { BottomNav, SideNav } from "@/components/admin/admin-nav";
import { PanelShell } from "@/components/admin/panel-shell";
import { Logo } from "@/components/layout/logo";
import { PageTransition } from "@/components/shared/page-transition";
import { countNewEnquiries } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getSettings } from "@/lib/site";

/** Pages inside also call requireAdmin() through their data functions, so this is not the only check. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const [newEnquiries, { hiddenMenus }, { name, email }, saved] = await Promise.all([
    countNewEnquiries(),
    getSettings(),
    requireAdmin(),
    cookies(),
  ]);
  const menu = { newEnquiries, hiddenMenus, account: { name, email } };
  return (
    <PanelShell
      startsSmall={saved.get(MENU_COOKIE)?.value === "small"}
      header={
        <>
          <Link
            href={ADMIN_ROUTES.home}
            aria-label={`${ADMIN_NAME}, go to the dashboard`}
            className="flex min-h-17 shrink-0 items-center gap-3 overflow-hidden px-5 group-data-small/panel:lg:px-2 lg:gap-2.5 lg:border-b lg:border-navy-line lg:px-4"
          >
            <Logo
              isOnDark
              priority
              className="h-9 shrink-0 group-data-small/panel:lg:h-auto group-data-small/panel:lg:w-full lg:h-7.5"
            />
            <span className="border-l border-sky pl-3 leading-tight font-semibold whitespace-nowrap group-data-small/panel:lg:hidden lg:pl-2.5 lg:text-[0.9375rem]">
              {ADMIN_NAME}
            </span>
          </Link>
          <SideNav {...menu} />
        </>
      }
    >
      <PageTransition>
        <main className="min-w-0 bg-canvas px-5 pt-5 pb-28 group-has-data-save-bar/panel:pb-10 md:px-8 lg:px-9 lg:pt-7 lg:pb-14">
          <div className="mx-auto max-w-[75rem]">{children}</div>
        </main>
      </PageTransition>
      <BottomNav {...menu} />
    </PanelShell>
  );
}
