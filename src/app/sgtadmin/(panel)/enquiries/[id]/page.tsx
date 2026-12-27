import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  ClipboardList,
  Contact,
  History,
  NotebookPen,
} from "lucide-react";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminLink } from "@/components/admin/admin-link";
import { DeleteSection } from "@/components/admin/delete-section";
import { EnquiryBadge } from "@/components/admin/enquiry-badge";
import { EnquiryHistory } from "@/components/admin/enquiry-history";
import { EnquiryNotes } from "@/components/admin/enquiry-notes";
import { ContactCustomer, EnquiryFacts } from "@/components/admin/enquiry-parts";
import { EnquiryStatusButtons } from "@/components/admin/enquiry-status";
import { FollowUp } from "@/components/admin/follow-up";
import { ItemGone } from "@/components/admin/item-gone";
import { KeepFresh } from "@/components/admin/keep-fresh";
import { NoticeArea } from "@/components/admin/notice-area";
import { Panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import { formatWhen, toFields } from "@/lib/admin/dates";
import { deleteEnquiry } from "@/lib/admin/enquiry-actions";
import { findEnquiry } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";
import type { EnquiryDetails } from "@/types/enquiry";

export const metadata = { title: "Enquiry" };

/**
 * Computers: reading on the left, acting on the right. Everything below 1280 is one column in the order of a
 * call: call, mark, what they need, follow-up, notes, history. The two halves are no boxes there.
 */
export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const [found, { companyName }] = await Promise.all([
    params.then(({ id }) => findEnquiry(id)),
    getSettings(),
  ]);
  if (!found) return <ItemGone />;
  const { enquiry, record, previous, next, readAt } = found;
  const kind = enquiry.kind === "quote" ? "Quote request" : "Message from the contact page";
  const followUpAt = enquiry.status === "follow_up" ? enquiry.followUpAt : null;

  return (
    // The key: "Next" opens the same page, and nothing typed for one person may stay for the next.
    <NoticeArea key={enquiry.id}>
      <KeepFresh readAt={readAt} />
      <AdminHeading
        title={enquiry.name}
        badge={<EnquiryBadge status={enquiry.status} />}
        intro={
          <>
            {kind}, received {formatWhen(enquiry.createdAt)}
            {/* On a phone the details stand below the first screen, so the main one is said here too. */}
            {enquiry.item && <span className="block font-medium text-ink sm:hidden">{enquiry.item}</span>}
          </>
        }
        back={{ label: "Back to Enquiries", href: ADMIN_ROUTES.enquiries }}
        steps={record && <Steps previous={previous} next={next} />}
      />
      <div className="grid gap-3 md:gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:items-start">
        <div className="contents xl:col-start-2 xl:row-start-1 xl:block xl:space-y-5 xl:[@media(min-height:52rem)]:sticky xl:[@media(min-height:52rem)]:top-7">
          <Panel title="Contact Customer" icon={Contact}>
            <ContactCustomer enquiry={enquiry} companyName={companyName} />
          </Panel>
          <Panel title="Update Status" icon={CircleDot}>
            <EnquiryStatusButtons
              id={enquiry.id}
              status={enquiry.status}
              hasFollowUp={followUpAt !== null}
              canFollowUp={record !== null}
            />
          </Panel>
          {record && (
            <Panel title="Schedule Follow-up" icon={CalendarClock} className="max-xl:order-2">
              <FollowUp
                key={followUpAt}
                id={enquiry.id}
                at={followUpAt}
                note={followUpAt ? enquiry.followUpNote : ""}
                isOverdue={followUpAt !== null && new Date(followUpAt).getTime() < readAt}
                today={toFields(new Date(readAt).toISOString()).date}
              />
            </Panel>
          )}
        </div>

        <div className="contents xl:col-start-1 xl:row-start-1 xl:block xl:space-y-5">
          <Panel title="Enquiry Details" icon={ClipboardList} className="max-xl:order-1">
            <EnquiryFacts enquiry={enquiry} />
          </Panel>
          {record && (
            <>
              <Panel
                title="Internal Notes"
                icon={NotebookPen}
                hint="Only you can see them."
                className="max-xl:order-3"
              >
                <EnquiryNotes enquiryId={enquiry.id} notes={record.notes} />
              </Panel>
              <Panel title="Activity History" icon={History} className="max-xl:order-4">
                <EnquiryHistory enquiry={enquiry} events={record.events} />
              </Panel>
            </>
          )}
        </div>
      </div>
      <DeleteSection
        noun="enquiry"
        name={`the enquiry from ${enquiry.name}`}
        hint="Use this for spam, or when someone asks you to remove their details. To put it aside, mark it Closed instead."
        onDelete={deleteEnquiry.bind(null, enquiry.id)}
      />
    </NoticeArea>
  );
}

/** The enquiries beside this one in the list. At either end the button stays, but cannot be pressed. */
function Steps({ previous, next }: Pick<EnquiryDetails, "previous" | "next">) {
  const steps = [
    { label: "Previous", target: previous, Icon: ChevronLeft },
    { label: "Next", target: next, Icon: ChevronRight },
  ];
  return (
    <nav aria-label="Other enquiries" className="flex shrink-0 gap-2">
      {steps.map(({ label, target, Icon }) => {
        const content = (
          <>
            {label === "Previous" && <Icon aria-hidden />}
            <span className="max-sm:sr-only">{label}</span>
            {target && <span className="sr-only"> enquiry, from {target.name}</span>}
            {label === "Next" && <Icon aria-hidden />}
          </>
        );
        const look = "border-line max-sm:w-11 max-sm:px-0";
        return target ? (
          <Button key={label} asChild variant="outline" size="sm" className={look}>
            <AdminLink href={`${ADMIN_ROUTES.enquiries}/${target.id}`} title={target.name}>
              {content}
            </AdminLink>
          </Button>
        ) : (
          <Button key={label} type="button" disabled variant="outline" size="sm" className={look}>
            {content}
          </Button>
        );
      })}
    </nav>
  );
}
