import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { FaqForm } from "@/components/admin/faq-form";
import { ItemGone } from "@/components/admin/item-gone";
import { ROUTES } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { listLinkGroups } from "@/lib/admin/link-groups";
import { deleteItem } from "@/lib/admin/item-actions";
import { findFaq } from "@/lib/admin/queries";

export const metadata = { title: "Edit question" };

export default async function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [faq, linkGroups] = await Promise.all([findFaq(id), listLinkGroups()]);
  if (!faq) return <ItemGone />;
  return (
    <>
      <AdminHeading
        title="Edit question"
        intro="Visitors see your changes after you save. A star (*) marks what must be filled in."
        back={{ label: "All FAQs", href: ADMIN_ROUTES.faqs }}
        publicHref={faq.isPublished ? ROUTES.faqs : undefined}
      />
      <FaqForm key={faq.id} faq={faq} linkGroups={linkGroups} nextOrder={faq.sortOrder} hasAi={hasAiKey()} />
      <DeleteSection noun="question" onDelete={deleteItem.bind(null, "faqs", faq.id)} name="this question" />
    </>
  );
}
