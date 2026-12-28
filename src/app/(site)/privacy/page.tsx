import { PageHeader } from "@/components/shared/page-header";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSettings } from "@/lib/site";
import { formatPhone } from "@/lib/site/contact";
import { fill } from "@/lib/utils";

export const generateMetadata = () => pageMetadata(ROUTES.privacy);

export default async function PrivacyPage() {
  const content = pageContent.privacy;
  const { phone, email } = await getSettings();
  /* The number stays on one line. */
  const values = { phone: formatPhone(phone).replaceAll(" ", "\u00a0"), email };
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
