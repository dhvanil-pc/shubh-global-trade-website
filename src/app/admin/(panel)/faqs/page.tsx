import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { ROUTES } from "@/config/routes";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { listFaqs } from "@/lib/admin/queries";

export const metadata = { title: "FAQs" };

export default async function AdminFaqsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [faqs, search] = await Promise.all([listFaqs(), searchParams]);
  return (
    <>
      <AdminHeading
        title="FAQs"
        intro="Questions that customers often ask, with your answers. They show on the homepage."
        action={{ label: "Add question", href: `${ROUTES.adminFaqs}/new` }}
      />
      <ItemList
        table="faqs"
        noun="question"
        hasPhotos={false}
        orderHint="Visitors see the questions in this order. Put the most asked one first."
        initialNotice={listNotice(search, faqs)}
        items={faqs.map((faq) => ({
          id: faq.id,
          name: faq.name,
          detail: faq.answer,
          isPublished: faq.isPublished,
          editHref: `${ROUTES.adminFaqs}/${faq.id}`,
        }))}
      />
    </>
  );
}
