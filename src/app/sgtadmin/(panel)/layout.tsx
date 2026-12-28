import { cookies } from "next/headers";
import Link from "next/link";
import { ADMIN_NAME, ADMIN_ROUTES, MENU_COOKIE } from "@/config/admin";
import { BottomNav, SideNav } from "@/components/admin/admin-nav";
import { NewEnquiries } from "@/components/admin/new-enquiries";
import { PanelShell } from "@/components/admin/panel-shell";
import { Logo } from "@/components/layout/logo";
import { PageTransition } from "@/components/shared/page-transition";
import { countNewEnquiries } from "@/lib/admin/queries";
import { isFirstLogo } from "@/config/logo";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getSettings } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Pages inside also call requireAdmin() through their data functions, so this is not the only check. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const [count, settings, { name, email }, saved] = await Promise.all([
    countNewEnquiries(),
    getSettings(),
    requireAdmin(),
    cookies(),
  ]);
  const { hiddenMenus } = settings;
  const isFirst = isFirstLogo(settings.logo);
  const menu = { hiddenMenus, account: { name, email } };
  return (
    <NewEnquiries fromServer={{ count }}>
      <PanelShell
        startsSmall={saved.get(MENU_COOKIE)?.value === "small"}
        header={
          <>
            <Link
              href={ADMIN_ROUTES.home}
              aria-label={`${ADMIN_NAME}, go to the dashboard`}
              className="flex min-h-15 shrink-0 items-center gap-3 overflow-hidden px-5 group-data-small/panel:lg:justify-center group-data-small/panel:lg:px-0 lg:h-(--brand) lg:min-h-0 lg:border-b lg:border-navy-line lg:pr-3"
            >
              {/* In the small menu only the drop of the first logo shows. Another logo shows whole, only smaller. */}
              <span
                className={cn(
                  "shrink-0 overflow-hidden",
                  isFirst && "group-data-small/panel:lg:w-[1.875rem]",
                )}
              >
                <Logo
                  settings={settings}
                  isOnDark
                  priority
                  className={cn(
                    "h-9 lg:h-8.5 group-data-small/panel:lg:h-10",
                    isFirst
                      ? "max-w-none"
                      : "max-w-[7.5rem] group-data-small/panel:lg:max-w-14 group-data-small/panel:lg:object-center",
                  )}
                />
              </span>
              <span className="border-l border-sky/60 pl-3 leading-6 font-semibold whitespace-nowrap group-data-small/panel:lg:hidden">
                {ADMIN_NAME}
              </span>
            </Link>
            <SideNav {...menu} />
          </>
        }
      >
        <PageTransition>
          <main className="min-w-0 bg-canvas px-4 pt-4 pb-28 group-has-data-save-bar/panel:pb-0 sm:px-5 md:px-8 lg:px-6 lg:pt-6 lg:pb-10 2xl:px-8">
            <div className="mx-auto max-w-[82rem]">{children}</div>
          </main>
        </PageTransition>
        <BottomNav {...menu} />
      </PanelShell>
    </NewEnquiries>
  );
}
