import { AdminHeading } from "@/components/admin/admin-heading";
import { Panel } from "@/components/admin/panel";
import { NameForm, PasswordForm } from "@/components/admin/profile-forms";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata = { title: "Admin Profile" };

export default async function AdminProfilePage() {
  const { email, name } = await requireAdmin();
  return (
    <>
      <AdminHeading title="Admin Profile" intro="Your own login. Nothing here is shown on the website." />
      <div className="space-y-3 md:space-y-5">
        <Panel title="Your details">
          <p className="mb-5 wrap-anywhere">
            <span className="block text-slate">You sign in with</span>
            <span className="font-semibold text-navy">{email}</span>
          </p>
          <NameForm name={name} />
        </Panel>
        <Panel title="Change your password" hint="Choose one that you use nowhere else.">
          <PasswordForm />
        </Panel>
        <Panel title="Sign out" hint="Do this when you have used a computer that is not yours.">
          <SignOutButton className="max-w-40" />
        </Panel>
      </div>
    </>
  );
}
