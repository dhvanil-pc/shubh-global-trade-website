import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { FaqAdminList } from "@/components/admin/lists/faq-list";
import { HOME_QUESTIONS } from "@/components/home/faq";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listFaqs } from "@/lib/admin/queries";

export const metadata = { title: "FAQs" };

export default async function AdminFaqsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [faqs, search] = await Promise.all([listFaqs(), searchParams]);
  return (
    <>
      <AdminHeading
        title="FAQs"
        intro={`Questions customers often ask. All show on the FAQs page, and the first ${HOME_QUESTIONS} also on your homepage.`}
        action={{ label: "Add question", href: `${ADMIN_ROUTES.faqs}/new` }}
      />
      <FaqAdminList faqs={faqs} initialNotice={listNotice(search, faqs, "question")} />
    </>
  );
}
