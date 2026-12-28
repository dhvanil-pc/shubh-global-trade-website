import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ROUTES } from "@/config/routes";
import { getSettings } from "@/lib/site";

interface AuthCardProps {
  title: string;
  intro?: string;
  children: React.ReactNode;
}

/** A white card on the company navy, for the pages before signing in. */
export async function AuthCard({ title, intro, children }: AuthCardProps) {
  return (
    <main className="on-navy flex min-h-dvh flex-col items-center bg-navy px-5 py-10 md:justify-center md:py-16">
      <Link href={ROUTES.home} aria-label="Go to the website">
        <Logo settings={await getSettings()} isOnDark priority className="h-16" />
      </Link>
      <div className="mt-8 w-full max-w-lg rounded-card bg-white p-6 text-ink md:p-9">
        <h1 className="text-h2 text-navy!">{title}</h1>
        {intro && <p className="mt-2">{intro}</p>}
        <div className="mt-6 [&_:focus-visible]:outline-blue!">{children}</div>
      </div>
      <Link
        href={ROUTES.home}
        className="mt-5 inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4 hover:text-sky"
      >
        Go to the website
      </Link>
    </main>
  );
}
