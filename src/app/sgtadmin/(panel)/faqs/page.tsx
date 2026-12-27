import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ItemList } from "@/components/admin/item-list";
import { listNotice, type ListSearchParams } from "@/lib/admin/list-notice";
import { HOME_QUESTIONS } from "@/components/home/faq";
import { listFaqs } from "@/lib/admin/queries";

export const metadata = { title: "FAQs" };

export default async function AdminFaqsPage({ searchParams }: { searchParams: ListSearchParams }) {
  const [faqs, search] = await Promise.all([listFaqs(), searchParams]);
  return (
    <>
      <AdminHeading
        title="FAQs"
        intro={`Questions that customers often ask, with your answers. All of them show on the FAQs page of the website, and the first ${HOME_QUESTIONS} on the homepage too.`}
        action={{ label: "Add question", href: `${ADMIN_ROUTES.faqs}/new` }}
      />
      <ItemList
        table="faqs"
        noun="question"
        hasPhotos={false}
        orderHint="Visitors see the questions in this order. Put the most asked one first."
        initialNotice={listNotice(search, faqs, "question")}
        items={faqs.map((faq) => ({
          id: faq.id,
          name: faq.name,
          detail: faq.answer,
          isPublished: faq.isPublished,
          editHref: `${ADMIN_ROUTES.faqs}/${faq.id}`,
        }))}
      />
    </>
  );
}
