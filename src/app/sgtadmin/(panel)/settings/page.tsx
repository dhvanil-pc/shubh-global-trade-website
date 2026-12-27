import { AdminHeading } from "@/components/admin/admin-heading";
import { SettingsForm } from "@/components/admin/settings-form";
import { hasEmail } from "@/config/server-settings";
import { savedSettings } from "@/content/site-settings";
import { readSettings } from "@/lib/admin/queries";

export const metadata = { title: "Website Settings" };

export default async function AdminSettingsPage() {
  const settings = await readSettings();
  return (
    <>
      <AdminHeading
        title="Website Settings"
        intro="Change a detail once here, and every page of the website follows."
      />
      <SettingsForm settings={settings ?? savedSettings} hasEmail={hasEmail()} />
    </>
  );
}
