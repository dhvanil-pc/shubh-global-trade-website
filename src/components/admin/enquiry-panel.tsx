import { ChevronDown } from "lucide-react";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { EnquiryHistory } from "@/components/admin/enquiry-history";
import { EnquiryNotes } from "@/components/admin/enquiry-notes";
import { ContactCustomer, EnquiryFacts } from "@/components/admin/enquiry-parts";
import { EnquiryStatusButtons } from "@/components/admin/enquiry-status";
import { FollowUp } from "@/components/admin/follow-up";
import { NoticeArea } from "@/components/admin/notice-area";
import { formatWhen, toFields } from "@/lib/admin/dates";
import { deleteEnquiry } from "@/lib/admin/enquiry-actions";
import { cn } from "@/lib/utils";
import type { EnquiryDetails } from "@/types/enquiry";

interface EnquiryPanelProps extends EnquiryDetails {
  readAt: number;
  companyName: string;
}

/** What stands in the side panel: the parts of the full page, in the order of a call, without cards. */
export function EnquiryPanel({ enquiry, record, readAt, companyName }: EnquiryPanelProps) {
  const followUpAt = enquiry.status === "follow_up" ? enquiry.followUpAt : null;
  return (
    <NoticeArea key={enquiry.id}>
      <div className="divide-y divide-line [&>*]:px-4 [&>*]:py-4 sm:[&>*]:px-5">
        <Part title="Contact Customer" isTitleHidden>
          <p className="mb-3 text-slate">
            {enquiry.kind === "quote" ? "Quote request" : "Message from the contact page"},{" "}
            {formatWhen(enquiry.createdAt)}
          </p>
          <ContactCustomer enquiry={enquiry} companyName={companyName} />
        </Part>
        <Part title="Enquiry Details">
          <EnquiryFacts enquiry={enquiry} />
        </Part>
        <Part title="Update Status">
          <EnquiryStatusButtons
            id={enquiry.id}
            status={enquiry.status}
            hasFollowUp={followUpAt !== null}
            canFollowUp={record !== null}
          />
        </Part>
        {record && (
          <>
            <Part title="Schedule Follow-up">
              <FollowUp
                key={followUpAt}
                id={enquiry.id}
                at={followUpAt}
                note={followUpAt ? enquiry.followUpNote : ""}
                isOverdue={followUpAt !== null && new Date(followUpAt).getTime() < readAt}
                today={toFields(new Date(readAt).toISOString()).date}
              />
            </Part>
            <Part title="Internal Notes" hint="Only you can see them.">
              <EnquiryNotes enquiryId={enquiry.id} notes={record.notes} />
            </Part>
            <details className="group">
              <summary className="-my-2 flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold text-navy [&::-webkit-details-marker]:hidden">
                Activity History
                <ChevronDown
                  aria-hidden
                  className="size-5 text-blue transition-transform duration-150 group-open:rotate-180"
                />
              </summary>
              <div className="pt-4">
                <EnquiryHistory enquiry={enquiry} events={record.events} />
              </div>
            </details>
          </>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 basis-52 text-sm text-slate">
            Delete only spam, or when someone asks you to remove their details.
          </p>
          <DeleteDialog
            noun="enquiry"
            name={`the enquiry from ${enquiry.name}`}
            onDelete={deleteEnquiry.bind(null, enquiry.id)}
          />
        </div>
      </div>
    </NoticeArea>
  );
}

interface PartProps {
  title: string;
  /** Said to a screen reader only, where the content explains itself. */
  isTitleHidden?: boolean;
  hint?: string;
  children: React.ReactNode;
}

function Part({ title, isTitleHidden, hint, children }: PartProps) {
  return (
    <section aria-label={title}>
      <h3 className={cn("text-lg", isTitleHidden ? "sr-only" : "mb-2.5")}>
        {title}
        {hint && <span className="ml-2 text-sm font-normal text-slate">{hint}</span>}
      </h3>
      {children}
    </section>
  );
}
