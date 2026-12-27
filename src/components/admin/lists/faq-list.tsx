"use client";

import { ListFrame } from "@/components/admin/lists/list-frame";
import { ItemRow, RowList } from "@/components/admin/lists/list-row";
import type { NoticeContent } from "@/components/admin/notice";
import { ADMIN_ROUTES } from "@/config/admin";
import type { FaqSummary } from "@/lib/admin/queries";

export function FaqAdminList({
  faqs,
  initialNotice,
}: {
  faqs: FaqSummary[];
  initialNotice: NoticeContent | null;
}) {
  return (
    <ListFrame
      table="faqs"
      noun="question"
      items={faqs}
      addHref={`${ADMIN_ROUTES.faqs}/new`}
      initialNotice={initialNotice}
      orderHint="Visitors see the questions in this order. Put the most asked one first."
      searchIn={(faq) => `${faq.name} ${faq.answer}`}
    >
      {(shown, { change }) => (
        <RowList>
          {shown.map((faq) => (
            <ItemRow
              key={faq.id}
              name={faq.name}
              editHref={`${ADMIN_ROUTES.faqs}/${faq.id}`}
              isPublished={faq.isPublished}
              onChange={(isPublished) => change(faq, isPublished)}
              detail={<p className="mt-0.5 line-clamp-1 max-w-[80ch] text-slate">{faq.answer}</p>}
            />
          ))}
        </RowList>
      )}
    </ListFrame>
  );
}
