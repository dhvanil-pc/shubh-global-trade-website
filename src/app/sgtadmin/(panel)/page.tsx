import { CalendarDays, ExternalLink, Inbox, Package, Plus, Settings, Wrench } from "lucide-react";
import { ADMIN_ROUTES } from "@/config/admin";
import { ActivityList } from "@/components/admin/activity-list";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminLink } from "@/components/admin/admin-link";
import { EnquiryContact } from "@/components/admin/enquiry-contact";
import { KeepFresh } from "@/components/admin/keep-fresh";
import { KpiCard } from "@/components/admin/kpi-card";
import { Panel } from "@/components/admin/panel";
import { Disclosure } from "@/components/shared/disclosure";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { formatWhen } from "@/lib/admin/dates";
import { readDashboard, type DashboardSummary } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getSettings } from "@/lib/site";

export const metadata = { title: "Dashboard" };

const HOW_TO: { question: string; steps: string[]; needsAi?: boolean }[] = [
  {
    question: "What do I do with an enquiry?",
    steps: [
      "Open Enquiries and press the name of the person.",
      "Call them, or answer on WhatsApp or by email.",
      "Mark it Contacted. When everything is done, mark it Closed.",
    ],
  },
  {
    question: "How do I add a product?",
    steps: [
      "Press Add product. Write the name and a subtitle.",
      "Add a photo and choose a category.",
      "Turn on the switch so visitors can see it, then press Add product.",
    ],
  },
  {
    question: "How do I use Write with AI?",
    needsAi: true,
    steps: [
      "Open a product, a service or a question and press Write with AI.",
      "Write a few words in English, Hindi or Gujarati, then press Write text.",
      "Read the text and correct it, then save. Visitors see nothing new before that.",
    ],
  },
  {
    question: "How do I hide something?",
    steps: [
      "Open the list, for example Products or Projects.",
      "Press the switch beside the item. Visitors stop seeing it at once.",
      "Nothing is deleted. Press the switch again to show it.",
    ],
  },
  {
    question: "How do I change the order?",
    steps: [
      "Open the list and press Change order.",
      "Move items with the up and down buttons, then press Save order.",
      "The first three products show on your homepage.",
    ],
  },
  {
    question: "How do I change my phone number?",
    steps: [
      "Open Website Settings and press Business details. Your address and opening hours are there too.",
      "Change it and press Save changes. Every page follows.",
    ],
  },
];

function shownText({ total, visible }: { total: number; visible: number }): string {
  if (total === 0) return "None yet";
  return total === visible ? "None hidden" : `${total - visible} hidden`;
}

export default async function DashboardPage() {
  const [summary, { companyName }, { name }] = await Promise.all([
    readDashboard(),
    getSettings(),
    requireAdmin(),
  ]);
  // The company is not greeted with its own name.
  const greeting = name && name !== companyName ? `Hello ${name}. ` : "";
  const { enquiries, products, services } = summary;
  return (
    <>
      <KeepFresh readAt={summary.readAt} />
      <AdminHeading title="Dashboard" intro={`${greeting}Who wrote to you, and what is on your website.`} />

      {/*
        On a phone everything stands in one grid: the two figures about enquiries, the people who wait, then
        the figures about the website. So the first person is on the first screen, also on a short phone.
      */}
      <div className="max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:[&_section]:col-span-2">
        <ul className="grid grid-cols-2 gap-3 max-md:contents md:gap-5 xl:grid-cols-4">
          <KpiCard
            icon={Inbox}
            label="New enquiries"
            value={enquiries.new}
            detail={enquiries.new === 0 ? "All answered" : "To answer"}
            href={`${ADMIN_ROUTES.enquiries}?status=new`}
            className="max-md:order-first"
          />
          <KpiCard
            icon={CalendarDays}
            label="Enquiries this month"
            value={enquiries.this_month}
            detail={`${enquiries.last_month} last month`}
            href={ADMIN_ROUTES.enquiries}
            className="max-md:order-first"
          />
          <KpiCard
            icon={Package}
            label="Products on website"
            value={products.visible}
            detail={shownText(products)}
            href={ADMIN_ROUTES.products}
            className="max-md:-order-1"
          />
          <KpiCard
            icon={Wrench}
            label="Services on website"
            value={services.visible}
            detail={shownText(services)}
            href={ADMIN_ROUTES.services}
            className="max-md:-order-1"
          />
        </ul>

        <div className="grid items-start gap-5 max-md:contents md:mt-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          {/* Below 1280 the columns dissolve: people first, then the actions, then the rest. */}
          <div className="grid min-w-0 gap-3 max-xl:contents md:gap-5">
            <Panel
              title="Pending enquiries"
              className="max-xl:order-first"
              hint={summary.pending.length > 0 ? "Not answered yet, the newest first." : undefined}
            >
              <PendingList
                pending={summary.pending}
                total={enquiries.new}
                hasAny={enquiries.total > 0}
                companyName={companyName}
              />
            </Panel>
            <Panel title="Recent changes" hint="What was changed in this panel.">
              <ActivityList activity={summary.activity} />
            </Panel>
          </div>

          <div className="grid min-w-0 gap-3 max-xl:contents md:gap-5">
            <Panel title="Quick actions" className="max-xl:order-first max-md:-order-1">
              <div className="grid grid-cols-2 gap-2.5 max-sm:[&_a]:px-2 max-[359px]:[&_svg]:hidden xl:[&_a]:px-2">
                <Button asChild>
                  <AdminLink href={`${ADMIN_ROUTES.products}/new`}>
                    <Plus aria-hidden />
                    Add product
                  </AdminLink>
                </Button>
                <Button asChild variant="outline">
                  <AdminLink href={`${ADMIN_ROUTES.projects}/new`}>
                    <Plus aria-hidden />
                    Add project
                  </AdminLink>
                </Button>
                <Button asChild variant="outline">
                  <AdminLink href={ADMIN_ROUTES.settings}>
                    <Settings aria-hidden />
                    Settings
                  </AdminLink>
                </Button>
                <Button asChild variant="outline">
                  <a href={ROUTES.home} target="_blank" rel="noopener">
                    <ExternalLink aria-hidden />
                    See website
                  </a>
                </Button>
              </div>
            </Panel>
            <Panel title="Most asked for" hint="What visitors chose in the quote form, in the last 90 days.">
              <MostAsked items={summary.most_asked} />
            </Panel>
            <Panel title="Help" hint="Press a question to see the steps.">
              <div className="divide-y divide-line border-y border-line">
                {HOW_TO.filter(({ needsAi }) => !needsAi || hasAiKey()).map(({ question, steps }) => (
                  <Disclosure
                    key={question}
                    title={question}
                    titleClassName="text-base"
                    summaryClassName="gap-2"
                  >
                    <ol className="list-decimal space-y-1.5 pb-4 pl-5 marker:font-semibold marker:text-blue">
                      {steps.map((step) => (
                        <li key={step} className="pl-1">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </Disclosure>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </>
  );
}

interface PendingListProps {
  pending: DashboardSummary["pending"];
  /** All new enquiries. The list holds the latest five. */
  total: number;
  hasAny: boolean;
  companyName: string;
}

function PendingList({ pending, total, hasAny, companyName }: PendingListProps) {
  if (pending.length === 0)
    return (
      <p>
        {hasAny
          ? "Nobody is waiting for an answer."
          : "No enquiries yet. When a visitor sends a form on your website, it appears here."}
      </p>
    );
  return (
    <>
      <ul className="divide-y divide-line border-t-2 border-navy">
        {pending.map((enquiry) => (
          <li key={enquiry.id} className="group relative flex items-center gap-4 py-3 last:pb-0">
            <div className="min-w-0 flex-1 wrap-anywhere">
              <h3 className="text-lg leading-snug">
                <AdminLink
                  href={`${ADMIN_ROUTES.enquiries}/${enquiry.id}`}
                  aria-label={`Open the enquiry from ${enquiry.name}`}
                  className="group-hover:text-blue after:absolute after:inset-0"
                >
                  {enquiry.name}
                </AdminLink>
              </h3>
              <p>{[enquiry.item || "Contact form", enquiry.location].filter(Boolean).join(", ")}</p>
              <p className="text-slate max-md:text-[0.9375rem]">{formatWhen(enquiry.created_at)}</p>
            </div>
            <EnquiryContact enquiry={enquiry} companyName={companyName} />
          </li>
        ))}
      </ul>
      {total > pending.length && (
        <AdminLink
          href={`${ADMIN_ROUTES.enquiries}?status=new`}
          className="text-link mt-3 inline-flex min-h-11 items-center"
        >
          See all {total}
        </AdminLink>
      )}
    </>
  );
}

function MostAsked({ items }: { items: DashboardSummary["most_asked"] }) {
  if (items.length === 0) return <p>Shows here after the first quote request.</p>;
  return (
    <ul className="divide-y divide-line border-t-2 border-navy">
      {items.map(({ item, count }) => (
        <li key={item} className="flex justify-between gap-4 py-2.5 last:pb-0">
          <span className="min-w-0 wrap-anywhere">{item}</span>
          <span className="figures shrink-0 font-semibold text-navy">
            {count === 1 ? "once" : `${count} times`}
          </span>
        </li>
      ))}
    </ul>
  );
}
