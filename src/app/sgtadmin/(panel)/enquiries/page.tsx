import { CalendarClock, ChevronLeft, ChevronRight, Search } from "lucide-react";
import Form from "next/form";
import { redirect } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminLink } from "@/components/admin/admin-link";
import { EnquiryContact } from "@/components/admin/enquiry-contact";
import { EnquiryBadge, STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { KeepFresh } from "@/components/admin/keep-fresh";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatWhen } from "@/lib/admin/dates";
import { countNewEnquiries, ENQUIRIES_PER_PAGE, listEnquiries } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ENQUIRY_STATUSES, type EnquiryStatus, type EnquirySummary } from "@/types/enquiry";

export const metadata = { title: "Enquiries" };

interface PageProps {
  searchParams: Promise<Partial<Record<"status" | "q" | "page" | "deleted", string | string[]>>>;
}

interface View {
  status: EnquiryStatus | null;
  query: string;
  page: number;
}

/** Only what is not the usual view goes into the address. */
function pathFor({ status, query, page }: View): string {
  const search = new URLSearchParams();
  if (status) search.set("status", status);
  if (query) search.set("q", query);
  if (page > 1) search.set("page", String(page));
  return search.size > 0 ? `${ADMIN_ROUTES.enquiries}?${search}` : ADMIN_ROUTES.enquiries;
}

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

export default async function EnquiriesPage({ searchParams }: PageProps) {
  const search = await searchParams;
  const view: View = {
    status: ENQUIRY_STATUSES.find((status) => status === one(search.status)) ?? null,
    query: one(search.q).trim().slice(0, 80),
    page: Math.min(10_000, Math.max(1, Math.trunc(Number(one(search.page))) || 1)),
  };
  const [{ items, total, readAt }, newEnquiries, { companyName }] = await Promise.all([
    listEnquiries(view),
    countNewEnquiries(),
    getSettings(),
  ]);
  // The last enquiry of a page can be deleted or change its status.
  if (items.length === 0 && view.page > 1) redirect(pathFor({ ...view, page: 1 }));
  const first = (view.page - 1) * ENQUIRIES_PER_PAGE + 1;

  return (
    <>
      <KeepFresh readAt={readAt} />
      <AdminHeading title="Enquiries" intro="Newest first. Press a name to read more." />
      {search.deleted && (
        <Alert role="status" variant="success" className="mb-4">
          The enquiry was deleted.
        </Alert>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav
          aria-label="Show enquiries"
          className="flex rounded-control border border-line bg-white p-0.5 max-sm:w-full"
        >
          {[null, ...ENQUIRY_STATUSES].map((status) => (
            <AdminLink
              key={status ?? "all"}
              href={pathFor({ ...view, status, page: 1 })}
              aria-current={status === view.status ? "true" : undefined}
              className="flex min-h-11 items-center justify-center rounded-[4px] px-3 font-semibold text-navy hover:bg-mist aria-[current=true]:bg-navy aria-[current=true]:text-white max-sm:grow max-sm:px-1.5 max-sm:text-[0.9375rem] max-[25rem]:px-0.5 max-[25rem]:text-sm"
            >
              {status ? STATUS_LABELS[status] : "All"}
              {status === "new" && newEnquiries > 0 && !view.query && (
                <span className="figures ml-1">({newEnquiries})</span>
              )}
            </AdminLink>
          ))}
        </nav>
        <Form
          action={ADMIN_ROUTES.enquiries}
          className="relative min-w-60 grow sm:max-w-xs sm:min-w-80 md:ml-auto"
        >
          {view.status && <input type="hidden" name="status" value={view.status} />}
          <Input
            key={view.query}
            type="search"
            name="q"
            defaultValue={view.query}
            maxLength={80}
            aria-label="Search enquiries"
            placeholder="Name, phone or product"
            className="pl-12 sm:pr-20"
          />
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 stroke-[1.75] text-blue max-sm:hidden"
          />
          {/* On a phone the magnifier itself is the button; its keyboard has a search key as well. */}
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="absolute top-0.5 max-sm:left-0.5 max-sm:w-11 max-sm:p-0 max-sm:hover:bg-transparent sm:right-0.5"
          >
            <Search aria-hidden className="sm:hidden" />
            <span className="max-sm:sr-only">Search</span>
          </Button>
        </Form>
      </div>

      {items.length === 0 ? (
        <NothingHere view={view} />
      ) : (
        <>
          {view.query && (
            <p className="mb-2 flex flex-wrap items-center gap-x-4 wrap-anywhere">
              {total} found for &quot;{view.query}&quot;
              <AdminLink
                href={ADMIN_ROUTES.enquiries}
                className="text-link inline-flex min-h-11 items-center"
              >
                Show all enquiries
              </AdminLink>
            </p>
          )}
          <ul className="space-y-3">
            {items.map((enquiry) => (
              <EnquiryRow key={enquiry.id} enquiry={enquiry} companyName={companyName} readAt={readAt} />
            ))}
          </ul>
          {total > ENQUIRIES_PER_PAGE && (
            <nav
              aria-label="Pages"
              className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3"
            >
              <p className="figures">
                {first} to {first + items.length - 1} of {total}
              </p>
              <div className="flex gap-2">
                {view.page > 1 && (
                  <Button asChild variant="outline" size="sm" className="px-4">
                    <AdminLink href={pathFor({ ...view, page: view.page - 1 })}>
                      <ChevronLeft aria-hidden />
                      Newer
                    </AdminLink>
                  </Button>
                )}
                {view.page * ENQUIRIES_PER_PAGE < total && (
                  <Button asChild variant="outline" size="sm" className="px-4">
                    <AdminLink href={pathFor({ ...view, page: view.page + 1 })}>
                      Older
                      <ChevronRight aria-hidden />
                    </AdminLink>
                  </Button>
                )}
              </div>
            </nav>
          )}
        </>
      )}
    </>
  );
}

function NothingHere({ view }: { view: View }) {
  const isFiltered = Boolean(view.status || view.query);
  return (
    <div className="admin-card p-6 text-lg md:p-9">
      <p>
        {isFiltered
          ? view.query
            ? `Nothing found for "${view.query}".`
            : `No enquiries are marked "${STATUS_LABELS[view.status!]}".`
          : "No enquiries yet. When a visitor sends a form on your website, it appears here."}
      </p>
      {isFiltered && (
        <Button asChild variant="outline" className="mt-4">
          <AdminLink href={ADMIN_ROUTES.enquiries}>Show all enquiries</AdminLink>
        </Button>
      )}
    </div>
  );
}

interface EnquiryRowProps {
  enquiry: EnquirySummary;
  companyName: string;
  readAt: number;
}

/** The whole row opens the enquiry. Call and WhatsApp sit above that and work on their own. */
function EnquiryRow({ enquiry, companyName, readAt }: EnquiryRowProps) {
  const followUpAt = enquiry.status === "follow_up" ? enquiry.followUpAt : null;
  const isOverdue = followUpAt !== null && new Date(followUpAt).getTime() < readAt;
  const about = [enquiry.item || "Contact form", enquiry.location].filter(Boolean).join(", ");
  return (
    <li className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 admin-card p-3.5 transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--stage),white_55%)] md:gap-x-6 md:p-4 xl:grid-cols-[minmax(0,1fr)_10rem_6rem_auto]">
      <div>
        <h2 className="text-lg leading-snug wrap-anywhere md:text-xl">
          <AdminLink
            href={`${ADMIN_ROUTES.enquiries}/${enquiry.id}`}
            className="group-hover:text-blue after:absolute after:inset-0 after:rounded-card"
          >
            {enquiry.name}
          </AdminLink>
        </h2>
        <p className="mt-0.5 wrap-anywhere">{about}</p>
        {followUpAt && (
          <p
            className={cn(
              "mt-1 flex items-center gap-1.5 text-[0.9375rem] font-semibold",
              isOverdue ? "text-error" : "text-purple",
            )}
          >
            <CalendarClock aria-hidden className="size-4.5 shrink-0 stroke-[1.75]" />
            {isOverdue ? "Follow-up overdue: " : "Follow-up: "}
            {formatWhen(followUpAt)}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3 max-xl:order-last max-xl:col-span-2 xl:contents">
        <p className="text-slate max-md:text-[0.9375rem]">{formatWhen(enquiry.createdAt)}</p>
        <p>
          <EnquiryBadge status={enquiry.status} />
        </p>
      </div>
      <EnquiryContact enquiry={enquiry} companyName={companyName} isQuiet={enquiry.status === "closed"} />
    </li>
  );
}
