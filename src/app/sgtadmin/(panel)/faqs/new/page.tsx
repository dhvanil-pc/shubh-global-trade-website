import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { FaqForm } from "@/components/admin/faq-form";
import { hasAiKey } from "@/config/server-settings";
import { listLinkGroups } from "@/lib/admin/link-groups";
import { nextOrder } from "@/lib/admin/queries";

export const metadata = { title: "Add question" };

export default async function NewFaqPage() {
  const [linkGroups, order] = await Promise.all([listLinkGroups(), nextOrder("faqs")]);
  return (
    <>
      <AdminHeading
        title="Add a question"
        intro="Think of what customers ask you on the phone."
        back={{ label: "All FAQs", href: ADMIN_ROUTES.faqs }}
      />
      <FaqForm faq={null} linkGroups={linkGroups} nextOrder={order} hasAi={hasAiKey()} />
    </>
  );
}
