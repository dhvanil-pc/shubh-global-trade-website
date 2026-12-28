import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";

export const metadata: Metadata = { title: pageContent.notFound.h1 };

export default function NotFound() {
  return (
    <div className="on-navy bg-navy text-white">
      <div className="page-width py-16 md:py-28">
        <h1 className="text-h1">{pageContent.notFound.h1}</h1>
        <p className="mt-4 max-w-[52ch] text-lede text-sky">{pageContent.notFound.text}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="inverse">
            <Link href={ROUTES.products}>See products</Link>
          </Button>
          <Button asChild variant="outline-inverse">
            <Link href={ROUTES.contact}>Contact us</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
