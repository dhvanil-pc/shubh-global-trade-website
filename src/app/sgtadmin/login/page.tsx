import { ADMIN_NAME } from "@/config/admin";
import { AuthCard } from "@/components/admin/auth-card";
import { LoginForm } from "@/components/admin/login-form";
import { SetupScreen } from "@/components/admin/setup-screen";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { Alert } from "@/components/ui/alert";
import { getSupabaseSettings } from "@/config/server-settings";

interface PageProps {
  searchParams: Promise<{ problem?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: PageProps) {
  if (!getSupabaseSettings()) return <SetupScreen />;
  const { problem } = await searchParams;
  return (
    <AuthCard title={ADMIN_NAME} intro="Sign in to manage your website and answer enquiries.">
      {problem === "not-admin" && (
        <Alert variant="warning" className="mb-6">
          <p>Your login has ended, or it may not open the admin panel. Sign in again.</p>
          <SignOutButton className="mt-3" />
        </Alert>
      )}
      {problem === "unavailable" && (
        <Alert variant="destructive" className="mb-6">
          Signing in does not work right now. Wait a few minutes, then try again.
        </Alert>
      )}
      <LoginForm />
    </AuthCard>
  );
}
