import { Mail, Phone } from "lucide-react";
import { CopyButton } from "@/components/admin/copy-button";
import { FollowUp } from "@/components/admin/follow-up";
import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { toFields } from "@/lib/admin/dates";
import { enquiryLinks, followUpOf } from "@/lib/admin/enquiry-links";
import type { Enquiry } from "@/types/enquiry";

/** Number and email with a copy button, then Call, WhatsApp and Email. On the page and in the side panel. */
export function ContactCustomer({ enquiry, companyName }: { enquiry: Enquiry; companyName: string }) {
  const { hasNumber, ...links } = enquiryLinks(enquiry, companyName);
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

/** The short answers, one line each. The email address and the message follow in their own way. */
const FACTS: { key: "item" | "capacity" | "location" | "company"; label: string }[] = [
  { key: "item", label: "Product or service" },
  { key: "capacity", label: "Capacity" },
  { key: "location", label: "Location" },
  { key: "company", label: "Company" },
];

/** Only what they filled in. An empty answer has no line. */
export function EnquiryFacts({ enquiry }: { enquiry: Enquiry }) {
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

/** When to talk to them again. The key: another time is another follow-up, so its boxes start afresh. */
export function ScheduleFollowUp({ enquiry, readAt }: { enquiry: Enquiry; readAt: number }) {
  const { at, isOverdue } = followUpOf(enquiry, readAt);
  return (
    <FollowUp
      key={at}
      id={enquiry.id}
      at={at}
      note={at ? enquiry.followUpNote : ""}
      isOverdue={isOverdue}
      today={toFields(new Date(readAt).toISOString()).date}
    />
  );
}
