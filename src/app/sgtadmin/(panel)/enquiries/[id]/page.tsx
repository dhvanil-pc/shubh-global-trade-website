import { Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DeleteSection } from "@/components/admin/delete-section";
import { EnquiryNote } from "@/components/admin/enquiry-note";
import { EnquiryStatusButtons } from "@/components/admin/enquiry-status";
import { Panel } from "@/components/admin/panel";
import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { formatWhen } from "@/lib/admin/dates";
import { deleteEnquiry } from "@/lib/admin/enquiry-actions";
import { enquiryLinks } from "@/lib/admin/enquiry-links";
import { findEnquiry } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Enquiry } from "@/types/enquiry";

export const metadata = { title: "Enquiry" };

/** The short answers, one line each. The email address and the message follow in their own way. */
const FACTS: { key: keyof Enquiry; label: string }[] = [
  { key: "item", label: "Needs" },
  { key: "capacity", label: "Size or capacity" },
  { key: "location", label: "Place" },
  { key: "company", label: "Company" },
];

/**
 * Reading on the left, acting on the right, always in the same place. On a phone the order is: call and
 * status, what they wrote, the note, so everything that belongs to one call is together.
 */
export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const [enquiry, { companyName }] = await Promise.all([
    params.then(({ id }) => findEnquiry(id)),
    getSettings(),
  ]);
  if (!enquiry) notFound();
  const links = enquiryLinks(enquiry, companyName);
  const kind = enquiry.kind === "quote" ? "Quote request" : "Message from the contact page";

  return (
    <>
      <AdminHeading
        title={enquiry.name}
        intro={`${kind}. ${formatWhen(enquiry.createdAt)}.`}
        back={{ label: "All enquiries", href: ADMIN_ROUTES.enquiries }}
      />
      <div className="grid items-start gap-3 md:gap-5 xl:grid-cols-2 xl:grid-rows-[auto_1fr]">
        <section aria-label="Answer them" className="rounded-card bg-white p-5 md:p-7 xl:col-start-2">
          <h2 className="figures text-title leading-none">{links.number}</h2>
          <div className="mt-4 mb-5 grid grid-cols-2 gap-2.5 max-sm:[&_a]:px-2 max-[359px]:grid-cols-[2fr_3fr]">
            <Button asChild>
              <a href={links.call}>
                <Phone aria-hidden />
                Call
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={links.whatsapp} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon aria-hidden className="text-green" />
                WhatsApp
              </a>
            </Button>
          </div>
          <EnquiryStatusButtons id={enquiry.id} status={enquiry.status} />
        </section>

        <Panel title="What they wrote" className="min-w-0 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          <dl className="divide-y divide-line border-t-2 border-navy">
            {FACTS.filter(({ key }) => enquiry[key]).map(({ key, label }) => (
              <Fact key={key} label={label}>
                {enquiry[key]}
              </Fact>
            ))}
            {enquiry.email && (
              <Fact label="Email" className="max-sm:block">
                <a
                  href={`mailto:${enquiry.email}?subject=${encodeURIComponent(links.emailSubject)}`}
                  className="text-link -my-3 block py-3 max-sm:-mt-2 max-sm:pt-2.5"
                >
                  {/* A long address breaks after the @, not in the middle of a name. */}
                  {enquiry.email.split("@")[0]}@<wbr />
                  {enquiry.email.split("@").slice(1).join("@")}
                </a>
              </Fact>
            )}
            {enquiry.message && (
              <div className="py-3 last:pb-0">
                <dt className="text-slate">Message</dt>
                <dd className="mt-1 max-w-[60ch] wrap-anywhere whitespace-pre-line text-navy">
                  {enquiry.message}
                </dd>
              </div>
            )}
          </dl>
        </Panel>

        <Panel
          title="Your notes"
          hint="Only you can see them."
          className="min-w-0 xl:col-start-2 xl:row-start-2"
        >
          <EnquiryNote key={enquiry.id} id={enquiry.id} note={enquiry.note} />
        </Panel>
      </div>
      <DeleteSection
        noun="enquiry"
        name={`the enquiry from ${enquiry.name}`}
        hint="Use this for spam, or when someone asks you to remove their details. To put it aside, mark it Closed instead."
        onDelete={deleteEnquiry.bind(null, enquiry.id)}
      />
    </>
  );
}

interface FactProps {
  label: string;
  className?: string;
  children: React.ReactNode;
}

function Fact({ label, className, children }: FactProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 py-3 last:pb-0 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6",
        className,
      )}
    >
      <dt className="text-slate">{label}</dt>
      <dd className="font-semibold wrap-anywhere text-navy">{children}</dd>
    </div>
  );
}
