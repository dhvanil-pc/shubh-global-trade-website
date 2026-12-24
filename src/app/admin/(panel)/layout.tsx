import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { settings } from "@/config/settings";
import { ROUTES } from "@/config/routes";
import { requireAdmin } from "@/lib/auth/require-admin";

/** Pages inside also call requireAdmin() through their data functions, so this is not the only check. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { email } = await requireAdmin();
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
      <header className="border-b border-line bg-white px-5 py-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0 lg:py-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xl leading-tight font-bold [font-stretch:95%] text-navy">
            {settings.companyName}
            <span className="block text-sm font-normal [font-stretch:100%] text-slate">Admin panel</span>
          </p>
          <SignOutButton className="lg:hidden" />
        </div>
        <AdminNav />
        <div className="mt-auto hidden space-y-3 lg:block">
          <a
            href={ROUTES.home}
            target="_blank"
            rel="noopener"
            className="text-link inline-flex min-h-11 items-center"
          >
            View website
          </a>
          <p className="text-sm break-all text-slate">{email}</p>
          <SignOutButton />
        </div>
      </header>
      <main className="min-w-0 px-5 py-8 lg:px-10">
        <div className="mx-auto max-w-[65rem]">{children}</div>
      </main>
    </div>
  );
}
