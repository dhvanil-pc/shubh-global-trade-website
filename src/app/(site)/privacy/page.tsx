import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { formatPhone, settings } from "@/config/settings";
import { pageMeta } from "@/content/page-meta";
import { pageContent } from "@/content/pages";
import { buildMetadata } from "@/lib/seo/metadata";
import { fill } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({ ...pageMeta["/privacy"], path: ROUTES.privacy });

export default function PrivacyPage() {
  const content = pageContent.privacy;
  const values = { phone: formatPhone(settings.phone), email: settings.email };
  return (
    <>
      <PageHeader
        title={content.h1}
        intro={content.intro}
        crumbs={[{ label: "Privacy policy", href: ROUTES.privacy }]}
      />
      <div className="page-width section-space space-y-7 md:space-y-10">
        {content.sections.map((section) => (
          <section key={section.heading} className="max-w-[52ch]">
            <h2 className="text-h3">{section.heading}</h2>
            <p className="mt-2 md:mt-3">{fill(section.body, values)}</p>
          </section>
        ))}
      </div>
    </>
  );
}
