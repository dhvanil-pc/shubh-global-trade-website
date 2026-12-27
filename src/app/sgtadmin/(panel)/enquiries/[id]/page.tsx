import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  ClipboardList,
  Contact,
  History,
  Mail,
  NotebookPen,
  Phone,
} from "lucide-react";
import { notFound } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminLink } from "@/components/admin/admin-link";
import { CopyButton } from "@/components/admin/copy-button";
import { DeleteSection } from "@/components/admin/delete-section";
import { EnquiryBadge } from "@/components/admin/enquiry-badge";
import { EnquiryHistory } from "@/components/admin/enquiry-history";
import { EnquiryNotes } from "@/components/admin/enquiry-notes";
import { EnquiryStatusButtons } from "@/components/admin/enquiry-status";
import { FollowUp } from "@/components/admin/follow-up";
import { KeepFresh } from "@/components/admin/keep-fresh";
import { NoticeArea } from "@/components/admin/notice-area";
import { Panel } from "@/components/admin/panel";
import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { formatWhen, toFields } from "@/lib/admin/dates";
import { deleteEnquiry } from "@/lib/admin/enquiry-actions";
import { enquiryLinks } from "@/lib/admin/enquiry-links";
import { findEnquiry } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";
import type { Enquiry, EnquiryDetails } from "@/types/enquiry";

export const metadata = { title: "Enquiry" };

/** The short answers, one line each. The email address and the message follow in their own way. */
const FACTS: { key: "item" | "capacity" | "location" | "company"; label: string }[] = [
  { key: "item", label: "Product or service" },
  { key: "capacity", label: "Capacity" },
  { key: "location", label: "Location" },
  { key: "company", label: "Company" },
];

/**
 * Computers: reading on the left, acting on the right. Everything below 1280 is one column in the order of a
 * call: call, mark, what they need, follow-up, notes, history. The two halves are no boxes there.
 */
export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const [found, { companyName }] = await Promise.all([
    params.then(({ id }) => findEnquiry(id)),
    getSettings(),
  ]);
  if (!found) notFound();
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
            <Details enquiry={enquiry} />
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

function ContactCustomer({ enquiry, companyName }: { enquiry: Enquiry; companyName: string }) {
  const links = enquiryLinks(enquiry, companyName);
  const hasNumber = /\d/.test(enquiry.phone);
  const button = "grow gap-1.5 px-2";
  return (
    <>
      <dl className="-mt-2 mb-2.5 max-sm:mb-2">
        <div className="flex min-h-11 items-center gap-3">
          <dt className="w-12 shrink-0 text-[0.9375rem] text-slate max-[359px]:sr-only">Phone</dt>
          <dd className="flex min-w-0 grow items-center justify-between gap-2">
            <span className="figures text-lg font-semibold whitespace-nowrap text-navy">
              {hasNumber ? links.number : <Missing />}
            </span>
            {hasNumber && <CopyButton value={links.number} what="phone number" />}
          </dd>
        </div>
        <div className="flex min-h-11 items-center gap-3 border-t border-line">
          <dt className="w-12 shrink-0 text-[0.9375rem] text-slate max-[359px]:sr-only">Email</dt>
          <dd className="flex min-w-0 grow items-center justify-between gap-2">
            <span className="min-w-0 leading-snug wrap-anywhere text-navy">
              {enquiry.email ? (
                <>
                  {/* A long address breaks after the @, not in the middle of a name. */}
                  {enquiry.email.split("@")[0]}@<wbr />
                  {enquiry.email.split("@").slice(1).join("@")}
                </>
              ) : (
                <Missing />
              )}
            </span>
            {enquiry.email && <CopyButton value={enquiry.email} what="email address" />}
          </dd>
        </div>
      </dl>
      <div className="flex gap-2">
        {hasNumber && (
          <>
            <Button asChild size="sm" className={button}>
              <a href={links.call}>
                <Phone aria-hidden className="max-[359px]:hidden" />
                Call
              </a>
            </Button>
            <Button
              asChild
              size="sm"
              className={`${button} bg-green hover:bg-[color-mix(in_srgb,var(--green),black_20%)] active:bg-[color-mix(in_srgb,var(--green),black_30%)]`}
            >
              <a href={links.whatsapp} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon aria-hidden className="max-[359px]:hidden" />
                WhatsApp
              </a>
            </Button>
          </>
        )}
        {enquiry.email && (
          <Button asChild variant="outline" size="sm" className={`${button} border-control text-ink`}>
            <a href={`mailto:${enquiry.email}?subject=${encodeURIComponent(links.emailSubject)}`}>
              <Mail aria-hidden className="max-[359px]:hidden" />
              Email
            </a>
          </Button>
        )}
      </div>
    </>
  );
}

const Missing = () => <span className="text-base font-normal text-slate">Not given</span>;

/** Only what they filled in. An empty answer has no line. */
function Details({ enquiry }: { enquiry: Enquiry }) {
  const facts = FACTS.filter(({ key }) => enquiry[key]);
  return (
    <>
      {facts.length > 0 && (
        <dl className="divide-y divide-line border-t border-line">
          {facts.map(({ key, label }) => (
            <div
              key={key}
              className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 py-2.5 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6"
            >
              <dt className="leading-snug text-slate">{label}</dt>
              <dd className="leading-snug font-semibold wrap-anywhere text-navy">{enquiry[key]}</dd>
            </div>
          ))}
        </dl>
      )}
      {enquiry.message && (
        <section aria-labelledby="message-heading" className="rounded-control bg-mist p-4 not-first:mt-4">
          <h3 id="message-heading" className="text-base font-semibold text-navy">
            Customer Message
          </h3>
          <p className="mt-1.5 max-w-[65ch] wrap-anywhere whitespace-pre-line text-ink">{enquiry.message}</p>
        </section>
      )}
      {facts.length === 0 && !enquiry.message && (
        <p className="text-slate">They left only their contact details.</p>
      )}
    </>
  );
}
