import { AuthCard } from "@/components/admin/auth-card";

const STEPS = [
  "Create a project at supabase.com.",
  "Run the files in the supabase folder in the SQL editor, in number order.",
  "Copy the project URL and publishable key into the .env.local file.",
  "Restart the website and open this page again.",
];

/** Shown whenever Supabase is missing. There is no way past it. */
export function SetupScreen() {
  return (
    <AuthCard title="The admin panel is not set up yet">
      <p>
        The panel stays locked until the website is connected to Supabase. The public website works as normal
        and shows the saved product details.
      </p>
      <ol className="mt-5 list-decimal space-y-2 pl-6">
        {STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="mt-5 text-slate">Full instructions are in README.md.</p>
    </AuthCard>
  );
}
