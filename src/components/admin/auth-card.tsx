import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ROUTES } from "@/config/routes";

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-10 md:py-16">
      <Link href={ROUTES.home} className="inline-block">
        <Logo className="h-14" />
      </Link>
      <div className="mt-8 rounded-card border border-line bg-white p-6 md:p-8">
        <h1 className="mb-6 text-h2">{title}</h1>
        {children}
      </div>
    </main>
  );
}
