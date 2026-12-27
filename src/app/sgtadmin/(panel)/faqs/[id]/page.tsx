import { notFound } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { FaqForm } from "@/components/admin/faq-form";
import { hasAiKey } from "@/config/server-settings";
import { listLinkGroups } from "@/lib/admin/link-groups";
import { deleteItem } from "@/lib/admin/item-actions";
import { findFaq } from "@/lib/admin/queries";

export const metadata = { title: "Edit question" };

export default async function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [faq, linkGroups] = await Promise.all([findFaq(id), listLinkGroups()]);
  if (!faq) notFound();
  return (
    <>
      <AdminHeading
        title="Edit question"
        intro="Change what you need, then press Save changes."
        back={{ label: "All FAQs", href: ADMIN_ROUTES.faqs }}
      />
      <FaqForm key={faq.id} faq={faq} linkGroups={linkGroups} nextOrder={faq.sortOrder} hasAi={hasAiKey()} />
      <DeleteSection noun="question" onDelete={deleteItem.bind(null, "faqs", faq.id)} name="this question" />
    </>
  );
}
