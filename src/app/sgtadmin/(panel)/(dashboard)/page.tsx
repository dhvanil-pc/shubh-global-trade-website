import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  FolderPlus,
  Inbox,
  MapPin,
  Package,
  PackagePlus,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { ADMIN_ROUTES } from "@/config/admin";
import { ActivityList } from "@/components/admin/activity-list";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminLink } from "@/components/admin/admin-link";
import { EnquiryBadge } from "@/components/admin/enquiry-badge";
import { EnquiryContact } from "@/components/admin/enquiry-contact";
import { EnquiryTrend } from "@/components/admin/enquiry-trend";
import { KeepFresh } from "@/components/admin/keep-fresh";
import { KpiCard } from "@/components/admin/kpi-card";
import { Panel } from "@/components/admin/panel";
import { PendingEnquiries } from "@/components/admin/pending-enquiries";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { hasAiKey } from "@/config/server-settings";
import { formatAgo, formatToday, formatWhen } from "@/lib/admin/dates";
import { readDashboard, type DashboardSummary } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";

export const metadata = { title: "Dashboard" };

const NEW_ENQUIRIES = `${ADMIN_ROUTES.enquiries}?status=new`;

const QUICK_ACTIONS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Add Product", href: `${ADMIN_ROUTES.products}/new`, icon: PackagePlus },
  { label: "Add Service", href: `${ADMIN_ROUTES.services}/new`, icon: Wrench },
  { label: "Add Work Photo", href: `${ADMIN_ROUTES.projects}/new`, icon: FolderPlus },
  { label: "View Enquiries", href: ADMIN_ROUTES.enquiries, icon: Inbox },
];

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
      "Press Add Product. Write the name and a subtitle.",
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
    question: "How do I write a blog post?",
    steps: [
      "Open Blog and press Add post. Write the title, a summary and the text, and add a photo.",
      "Choose Draft to keep it to yourself, Live to show it now, or Scheduled for a day and time.",
      "Press Add post. A scheduled post goes live by itself.",
    ],
  },
  {
    question: "How do I hide something?",
    steps: [
      "Open the list, for example Products or Our Work.",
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
      "Open Website Settings and press Contact Details. Your address and opening hours are on the same page.",
      "Change it and press Save changes. Every page follows.",
    ],
  },
];

interface Shown {
  total: number;
  visible: number;
}

function shownText({ total, visible }: Shown): string {
  if (total === 0) return "None yet";
  return total === visible ? "None hidden" : `${total - visible} hidden`;
}

/** Short enough for half a phone: "Latest 10 min ago". */
const latestText = (iso: string) =>
  `Latest ${formatAgo(iso)
    .replace(/ minutes?/, " min")
    .replace("Just", "just")}`;

export default async function DashboardPage() {
  const [summary, { companyName }] = await Promise.all([readDashboard(), getSettings()]);
  const { enquiries, products, services, pending } = summary;
  return (
    <>
      <KeepFresh readAt={summary.readAt} />
      <AdminHeading title="Dashboard" intro="An overview of your website and customer enquiries.">
        <div className="flex items-center gap-4 max-sm:w-full max-sm:justify-between">
          <p className="flex items-center gap-2 text-[0.9375rem] text-slate">
            <CalendarDays aria-hidden className="size-5 stroke-[1.75] text-blue" />
            {formatToday()}
          </p>
          {/* On a phone it is in the menu, one press away, so the first enquiry stays on the first screen. */}
          <Button asChild variant="outline" size="header" className="max-sm:hidden">
            <a href={ROUTES.home} target="_blank" rel="noopener">
              <ExternalLink aria-hidden />
              View Website
            </a>
          </Button>
        </div>
      </AdminHeading>

      {/*
        On a phone everything stands in one grid: the two figures about enquiries, the people who wait, then
        the figures about the website. So the first person is on the first screen, also on a short phone.
      */}
      <div className="max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:[&_section]:col-span-2">
        <ul className="grid grid-cols-2 gap-3 max-md:contents md:gap-5 xl:grid-cols-4">
          <KpiCard
            icon={Inbox}
            tone="orange"
            label="New Enquiries"
            value={enquiries.new}
            detail={pending[0] ? latestText(pending[0].created_at) : "All answered"}
            href={NEW_ENQUIRIES}
            className="max-md:order-first"
          />
          <KpiCard
            icon={CalendarDays}
            tone="blue"
            label="Monthly Enquiries"
            value={enquiries.this_month}
            detail={`${enquiries.last_month} last month`}
            href={`${ADMIN_ROUTES.enquiries}?date=month`}
            className="max-md:order-first"
          />
          <KpiCard
            icon={Package}
            tone="green"
            label="Published Products"
            value={products.visible}
            detail={shownText(products)}
            href={ADMIN_ROUTES.products}
            className="max-md:-order-1"
          />
          <KpiCard
            icon={Wrench}
            tone="purple"
            label="Published Services"
            value={services.visible}
            detail={shownText(services)}
            href={ADMIN_ROUTES.services}
            className="max-md:-order-1"
          />
        </ul>

        {/* From 1280 two columns, 65 to 35. Below that the columns dissolve: people first, then the actions. */}
        <div className="grid items-start gap-5 max-md:contents md:mt-5 md:max-xl:grid-cols-2 xl:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
          <div className="grid min-w-0 gap-5 max-xl:contents">
            <Panel
              title="Pending Enquiries"
              className="max-xl:order-first md:max-xl:col-span-2"
              action={
                <AdminLink
                  href={NEW_ENQUIRIES}
                  aria-label="View all new enquiries"
                  className="-my-2.5 inline-flex min-h-11 items-center gap-1 text-[0.9375rem] font-semibold text-blue hover:text-navy"
                >
                  View All
                  <ChevronRight aria-hidden className="size-4.5" />
                </AdminLink>
              }
            >
              <PendingEnquiries
                items={pending.map((enquiry) => ({
                  id: enquiry.id,
                  name: enquiry.name,
                  about: <AboutEnquiry enquiry={enquiry} />,
                  contact: <EnquiryContact enquiry={enquiry} companyName={companyName} />,
                }))}
                emptyText={
                  enquiries.total > 0
                    ? "Nobody is waiting for an answer."
                    : "No enquiries yet. When a visitor sends a form on your website, it appears here."
                }
              />
            </Panel>
            {summary.trend && (
              <Panel title="Enquiry Trends (Last 30 Days)" className="md:max-xl:col-span-2">
                <EnquiryTrend days={summary.trend} />
              </Panel>
            )}
            <Panel title="Recent Activity" className="max-xl:order-last md:max-xl:col-span-2">
              <ActivityList activity={summary.activity} />
            </Panel>
          </div>

          <div className="grid min-w-0 gap-5 max-xl:contents">
            <Panel title="Quick Actions" className="max-xl:order-first max-md:-order-1 md:max-xl:col-span-2">
              <ul className="grid grid-cols-2 gap-3 md:max-xl:grid-cols-4">
                {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <AdminLink
                      href={href}
                      className="group flex min-h-22 flex-col items-center justify-center gap-2 rounded-card border border-line p-2 text-center text-[0.9375rem] leading-tight font-semibold text-navy transition-colors duration-150 hover:border-sky hover:bg-blue-soft"
                    >
                      <Icon aria-hidden className="size-6 stroke-[1.75] text-blue" />
                      {label}
                    </AdminLink>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Most Requested Products & Services" hint="From quote requests in the last 90 days.">
              <MostRequested items={summary.most_asked} />
            </Panel>
            <Panel title="Website Content Summary" hint="What visitors can see now.">
              <ContentSummary summary={summary} />
            </Panel>
          </div>
        </div>
        <Help />
      </div>
    </>
  );
}

function AboutEnquiry({ enquiry }: { enquiry: DashboardSummary["pending"][number] }) {
  return (
    <>
      <div className="wrap-anywhere">
        <h3 className="mr-2.5 inline text-base">
          <AdminLink
            href={`${ADMIN_ROUTES.enquiries}/${enquiry.id}`}
            aria-label={`Open the enquiry from ${enquiry.name}`}
            className="group-hover:text-blue after:absolute after:inset-0"
          >
            {enquiry.name}
          </AdminLink>
        </h3>
        <EnquiryBadge status="new" />
      </div>
      <p className="mt-0.5 text-[0.9375rem] leading-snug wrap-anywhere">{enquiry.item || "Contact form"}</p>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-slate">
        {enquiry.location && (
          <span className="inline-flex min-w-0 items-center gap-1 wrap-anywhere">
            <MapPin aria-hidden className="size-4 shrink-0 stroke-[1.75]" />
            {enquiry.location}
          </span>
        )}
        <time dateTime={enquiry.created_at} title={formatWhen(enquiry.created_at)}>
          {formatAgo(enquiry.created_at)}
        </time>
      </p>
    </>
  );
}

const LIST = "divide-y divide-line border-t border-line";
const LIST_ROW =
  "group -mx-2 flex min-h-11 items-center justify-between gap-4 rounded-control px-2 py-2 text-[0.9375rem] leading-snug transition-colors duration-150 hover:bg-canvas";

/** Each line opens the enquiries about it. */
function MostRequested({ items }: { items: DashboardSummary["most_asked"] }) {
  if (items.length === 0) return <p className="text-slate">Shows here after the first quote request.</p>;
  return (
    <ol className={LIST}>
      {items.map(({ item, count }) => (
        <li key={item} className="last:-mb-2">
          <AdminLink href={`${ADMIN_ROUTES.enquiries}?q=${encodeURIComponent(item)}`} className={LIST_ROW}>
            <span className="min-w-0 font-medium wrap-anywhere text-navy group-hover:text-blue">{item}</span>
            <span className="shrink-0 text-slate">
              <span className="figures text-navy">{count}</span> {count === 1 ? "request" : "requests"}
            </span>
          </AdminLink>
        </li>
      ))}
    </ol>
  );
}

function ContentSummary({ summary }: { summary: DashboardSummary }) {
  const rows: { label: string; href: string; shown?: Shown; otherWords?: string }[] = [
    { label: "Products", href: ADMIN_ROUTES.products, shown: summary.products },
    { label: "Product Range", href: ADMIN_ROUTES.models, shown: summary.models },
    { label: "Services", href: ADMIN_ROUTES.services, shown: summary.services },
    {
      label: "Blog",
      href: ADMIN_ROUTES.blog,
      shown: summary.posts,
      otherWords: "not live yet",
    },
    { label: "Our Work", href: ADMIN_ROUTES.projects, shown: summary.projects },
    { label: "Clients", href: ADMIN_ROUTES.clients, shown: summary.clients },
    { label: "FAQs", href: ADMIN_ROUTES.faqs, shown: summary.faqs },
  ];
  return (
    <ul className={LIST}>
      {rows.map(
        ({ label, href, shown, otherWords = "hidden" }) =>
          shown && (
            <li key={label} className="last:-mb-2">
              <AdminLink href={href} className={LIST_ROW}>
                <span className="font-medium text-navy group-hover:text-blue">{label}</span>
                <span className="text-slate">
                  {shown.total > shown.visible && `${shown.total - shown.visible} ${otherWords}, `}
                  <span className="figures text-navy">{shown.visible}</span> on website
                </span>
              </AdminLink>
            </li>
          ),
      )}
    </ul>
  );
}

/** Folded away at the bottom of the page, so it is there on the day it is needed. */
function Help() {
  return (
    <details className="disclosure group/help admin-card order-last col-span-2 md:mt-5">
      <summary className="flex min-h-14 list-none items-center gap-3 rounded-card px-5 py-3 md:px-6 [&::-webkit-details-marker]:hidden">
        <CircleHelp aria-hidden className="size-5 shrink-0 stroke-[1.75] text-blue" />
        <h2 className="grow text-base">Help: short steps for everyday tasks</h2>
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 text-blue transition-transform duration-200 group-open/help:rotate-180"
        />
      </summary>
      <div className="grid gap-x-8 gap-y-6 px-5 pt-2 pb-6 md:grid-cols-2 md:px-6 xl:grid-cols-3">
        {HOW_TO.filter(({ needsAi }) => !needsAi || hasAiKey()).map(({ question, steps }) => (
          <div key={question}>
            <h3 className="text-base">{question}</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[0.9375rem] marker:font-semibold marker:text-blue">
              {steps.map((step) => (
                <li key={step} className="pl-1">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </details>
  );
}
