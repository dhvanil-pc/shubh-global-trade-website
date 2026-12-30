import { BLOCK, HEADING } from "@/components/catalog/detail-layout";
import { FaqList } from "@/components/shared/faq-list";
import type { Faq } from "@/types/site";

interface ItemQuestionsProps {
  heading: string;
  questions: (Pick<Faq, "question" | "answer"> & Partial<Pick<Faq, "linkLabel" | "linkHref">>)[];
  /** Beside the questions on wide screens, after them everywhere else. */
  aside?: React.ReactNode;
}

/** The questions of one product, service or city, as the same folded list as on the FAQs page. */
export function ItemQuestions({ heading, questions, aside }: ItemQuestionsProps) {
  if (questions.length === 0) return null;
  const faqs = questions.map((item, index) => ({
    linkLabel: null,
    linkHref: null,
    ...item,
    id: item.question,
    sortOrder: index,
    isPublished: true,
  }));
  return (
    <section data-reveal="" aria-labelledby="questions-heading">
      <div className={BLOCK}>
        <h2 id="questions-heading" className={HEADING}>
          {heading}
        </h2>
        {aside ? (
          <div className="grid items-start gap-x-16 gap-y-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] xl:gap-x-20">
            <FaqList faqs={faqs} />
            <div className="[overflow-anchor:none]">{aside}</div>
          </div>
        ) : (
          <div className="max-w-[56rem]">
            <FaqList faqs={faqs} />
          </div>
        )}
      </div>
    </section>
  );
}
