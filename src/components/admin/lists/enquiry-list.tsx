"use client";

import { CalendarClock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useOptimistic, useRef, useState, useTransition } from "react";
import { ADMIN_ROUTES } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";
import { KIND_LABELS, STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { EnquiryContact } from "@/components/admin/enquiry-contact";
import { EnquiryDrawer } from "@/components/admin/enquiry-drawer";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-status-select";
import { EmptyList, FilterSelect, FilterTabs, Pager, SearchBox } from "@/components/admin/lists/list-tools";
import { rememberListState } from "@/components/admin/lists/use-list-state";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatWhen } from "@/lib/admin/dates";
import { setEnquiryStatus } from "@/lib/admin/enquiry-actions";
import { enquiryLinks, followUpOf } from "@/lib/admin/enquiry-links";
import {
  ALL_ENQUIRIES,
  enquiriesPath,
  ENQUIRY_DATES,
  ENQUIRY_SORTS,
  isNarrowed,
  usualSort,
  type EnquiryView,
} from "@/lib/admin/enquiry-view";
import { cn } from "@/lib/utils";
import { ENQUIRY_STATUSES, type EnquiryStatus, type EnquirySummary } from "@/types/enquiry";

interface EnquiryListProps {
  view: EnquiryView;
  items: EnquirySummary[];
  /** Within the search and the dates. */
  counts: Record<EnquiryStatus, number>;
  pageSize: number;
  companyName: string;
  /** When the server read the list. Decides what is overdue. */
  readAt: number;
  /** False until the database can keep follow-ups. */
  canFollowUp: boolean;
  /** The opened enquiry with everything in it, made on the server. */
  details: { id: string; name: string; status: EnquiryStatus; content: React.ReactNode } | null;
}

const COLUMNS =
  "xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.6fr)_minmax(0,1fr)_8.75rem_8rem_9rem] xl:items-center xl:gap-x-4";

/** The enquiries as a table on a computer and as cards on smaller screens. A row opens beside the list. */
export function EnquiryList(props: EnquiryListProps) {
  const { items, counts, pageSize, companyName, readAt, canFollowUp, details } = props;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  /** Filters answer the press at once; the rows follow when the database has answered. */
  const [view, showView] = useOptimistic(props.view);
  const [rows, showStatus] = useOptimistic(items, (all, change: { id: string; status: EnquiryStatus }) =>
    all.map((row) => (row.id === change.id ? { ...row, status: change.status } : row)),
  );
  const [notice, setNotice] = useState<NoticeContent | null>(null);
  /** Closed here, while the address still has to follow. */
  const [closedId, setClosedId] = useState("");
  /** Opened by a press on this page, so the way to close it is the way back. */
  const isPushed = useRef(false);
  // A search waits a moment before it runs. By then another filter can have been pressed.
  const latest = useRef(view);
  useEffect(() => {
    latest.current = view;
  });
  useEffect(() => {
    const [, query = ""] = enquiriesPath({ ...props.view, open: "" }).split("?");
    rememberListState(ADMIN_ROUTES.enquiries, query && `?${query}`);
  }, [props.view]);
  // Closed and gone from the address: the forward button may open it again.
  useEffect(() => {
    if (props.view.open) return () => setClosedId("");
  }, [props.view.open]);

  function go(part: Partial<EnquiryView>) {
    const now = latest.current;
    const next = { ...now, page: 1, ...part };
    // The usual order belongs to the status, unless another order was chosen.
    if (part.status !== undefined && now.sort === usualSort(now.status)) next.sort = usualSort(next.status);
    startTransition(() => {
      showView(next);
      router.replace(enquiriesPath(next), { scroll: false });
    });
  }

  /**
   * The last enquiry of a page can be deleted or change its status. The list goes to its first page itself, so
   * the message with Undo stays.
   */
  const isPastEnd = items.length === 0 && props.view.page > 1;
  const goToStart = useEffectEvent(() => go({ page: 1 }));
  useEffect(() => {
    if (isPastEnd) goToStart();
  }, [isPastEnd]);

  function open(event: React.MouseEvent, id: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    isPushed.current = true;
    setClosedId("");
    startTransition(() => {
      showView({ ...view, open: id });
      router.push(enquiriesPath({ ...view, open: id }), { scroll: false });
    });
  }

  function close() {
    if (!view.open || closedId === view.open) return;
    setClosedId(view.open);
    if (isPushed.current) router.back();
    else router.replace(enquiriesPath({ ...view, open: "" }), { scroll: false });
    isPushed.current = false;
  }

  function changeStatus(
    { id, name, status: before }: Pick<EnquirySummary, "id" | "name" | "status">,
    status: EnquiryStatus,
    canUndo = true,
  ) {
    startTransition(async () => {
      showStatus({ id, status });
      const result = await setEnquiryStatus(id, status).catch(() => null);
      setNotice(
        result?.ok
          ? {
              ok: true,
              text: `${name} is now marked "${STATUS_LABELS[status]}".${status === "follow_up" ? " Open the enquiry to choose a date." : ""}`,
              undo: canUndo ? () => changeStatus({ id, name, status }, before, false) : undefined,
            }
          : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
      );
    });
  }

  const everything = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const total = props.view.status ? counts[props.view.status] : everything;
  const statuses = [
    { key: "" as const, label: "All", count: everything },
    ...ENQUIRY_STATUSES.map((key) => ({ key, label: STATUS_LABELS[key], count: counts[key] })),
  ];
  const chooseStatus = (status: EnquiryStatus | "") => go({ status: status || null });

  // The numbers belong to the view the server has read, not to the one that is on its way.
  if (everything === 0 && !isNarrowed(props.view)) {
    return (
      <EmptyList>No enquiries yet. When a visitor sends a form on your website, it appears here.</EmptyList>
    );
  }

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center gap-2">
        <FilterTabs
          label="Show enquiries"
          value={view.status ?? ""}
          onChange={chooseStatus}
          options={statuses}
          className="max-sm:hidden"
        />
        <SearchBox
          label="Search enquiries"
          placeholder="Name, phone or product"
          value={view.query}
          onSearch={(query) => query !== latest.current.query && go({ query: query.slice(0, 80) })}
          className="max-sm:basis-full"
        />
        <FilterSelect
          label="Status"
          value={view.status ?? ""}
          onChange={chooseStatus}
          options={statuses.map(({ key, label, count }) => ({ value: key, label: `${label} (${count})` }))}
          className="basis-28 sm:hidden"
        />
        <FilterSelect
          label="Received"
          value={view.dates}
          onChange={(dates) => go({ dates, from: "", to: "" })}
          options={ENQUIRY_DATES}
          className="basis-28 sm:max-w-40"
        />
        <FilterSelect
          label="Sort enquiries"
          value={view.sort}
          onChange={(sort) => go({ sort })}
          options={ENQUIRY_SORTS.filter(({ value }) => canFollowUp || value !== "due")}
          className="basis-28 sm:max-w-40"
        />
        {view.dates === "custom" && (
          <div className="flex basis-full flex-wrap gap-2">
            <DayBox label="From" value={view.from} onChange={(from) => go({ from })} />
            <DayBox label="To" value={view.to} onChange={(to) => go({ to })} />
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        {isNarrowed(props.view) && `${total} found`}
      </p>

      {isPastEnd ? null : rows.length === 0 ? (
        <EmptyList
          action={
            <Button type="button" variant="outline" onClick={() => go({ ...ALL_ENQUIRIES })}>
              Show all enquiries
            </Button>
          }
        >
          {props.view.query
            ? `No enquiry matches "${props.view.query}".`
            : "No enquiry matches what you chose above."}
        </EmptyList>
      ) : (
        <div
          role="table"
          aria-label="Enquiries"
          aria-busy={isPending}
          className={cn(
            "transition-opacity duration-150 max-xl:space-y-2.5 xl:admin-card",
            isPending && "opacity-70",
          )}
        >
          <div role="rowgroup" className="max-xl:sr-only">
            <div
              role="row"
              className={cn(
                "xl:grid xl:border-b xl:border-line xl:px-4 xl:py-2.5 xl:text-sm xl:font-semibold xl:text-slate",
                COLUMNS,
              )}
            >
              {["Customer", "Requirement", "Location", "Received", "Status", "Actions"].map((name) => (
                <span key={name} role="columnheader">
                  {name}
                </span>
              ))}
            </div>
          </div>
          <div role="rowgroup" className="max-xl:space-y-2.5 xl:divide-y xl:divide-line">
            {rows.map((enquiry) => (
              <EnquiryRow
                key={enquiry.id}
                enquiry={enquiry}
                href={enquiriesPath({ ...view, open: enquiry.id })}
                companyName={companyName}
                readAt={readAt}
                canFollowUp={canFollowUp}
                isOpen={view.open === enquiry.id && closedId !== enquiry.id}
                onOpen={(event) => open(event, enquiry.id)}
                onStatus={(status) => changeStatus(enquiry, status)}
              />
            ))}
          </div>
        </div>
      )}
      <Pager
        page={props.view.page}
        pageSize={pageSize}
        total={total}
        isBusy={isPending}
        onPage={(page) => {
          go({ page });
          window.scrollTo({ top: 0 });
        }}
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <EnquiryDrawer
        id={view.open === closedId ? "" : view.open}
        name={(details?.id === view.open ? details : rows.find(({ id }) => id === view.open))?.name}
        status={(details?.id === view.open ? details : rows.find(({ id }) => id === view.open))?.status}
        isMissing={props.view.open === view.open && !details}
        onClose={close}
      >
        {details?.id === view.open && details.content}
      </EnquiryDrawer>
    </>
  );
}

/** A day typed or chosen. The list changes when the day is complete, not at every key. */
function DayBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (day: string) => void;
}) {
  return (
    <label className="flex grow items-center gap-2 text-[0.9375rem] font-medium text-navy sm:grow-0">
      <span className="w-10 sm:w-auto">{label}</span>
      <Input
        type="date"
        defaultValue={value}
        min="2020-01-01"
        max="2099-12-31"
        onChange={({ target }) => target.validity.valid && onChange(target.value)}
        className="border-line sm:w-44"
      />
    </label>
  );
}

interface EnquiryRowProps {
  enquiry: EnquirySummary;
  href: string;
  companyName: string;
  readAt: number;
  canFollowUp: boolean;
  isOpen: boolean;
  onOpen: (event: React.MouseEvent) => void;
  onStatus: (status: EnquiryStatus) => void;
}

/** The whole row opens the enquiry. The status and the two contact buttons sit above that. */
function EnquiryRow(props: EnquiryRowProps) {
  const { enquiry, href, companyName, readAt, canFollowUp, isOpen, onOpen, onStatus } = props;
  const { name, item, kind, capacity, location, status, createdAt } = enquiry;
  const { at: followUpAt, isOverdue } = followUpOf(enquiry, readAt);
  return (
    <div
      role="row"
      className={cn(
        "group relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 transition-colors duration-150 max-xl:admin-card max-xl:p-3.5 xl:px-4 xl:py-2.5",
        "hover:bg-[color-mix(in_srgb,var(--mist),white_45%)]",
        isOpen && "bg-mist",
        COLUMNS,
      )}
    >
      <div role="cell" className="min-w-0">
        <h2 className="text-base leading-snug font-semibold wrap-anywhere text-navy">
          <AdminLink
            href={href}
            scroll={false}
            onClick={onOpen}
            className="group-hover:text-blue after:absolute after:inset-0 after:rounded-card"
          >
            {name}
          </AdminLink>
        </h2>
        <p className="figures mt-0.5 text-[0.9375rem] text-slate lg:text-sm">
          {enquiryLinks(enquiry, companyName).number}
        </p>
      </div>
      <div role="cell" className="min-w-0 text-[0.9375rem] leading-snug max-xl:col-span-2 max-xl:row-start-2">
        <p className="wrap-anywhere text-ink">
          {item || KIND_LABELS[kind]}
          {capacity && <span className="text-slate">, {capacity}</span>}
        </p>
        {followUpAt && (
          <p
            className={cn(
              "mt-0.5 flex items-center gap-1.5 text-sm font-semibold",
              isOverdue ? "text-error" : "text-purple",
            )}
          >
            <CalendarClock aria-hidden className="size-4 shrink-0 stroke-[1.75]" />
            {isOverdue ? "Follow-up overdue: " : "Follow-up: "}
            {formatWhen(followUpAt)}
          </p>
        )}
      </div>
      <div
        role="cell"
        className="min-w-0 self-end text-[0.9375rem] leading-snug text-slate max-xl:row-start-3 xl:self-center xl:text-ink"
      >
        <span className="line-clamp-2 wrap-anywhere">
          {location || <span className="max-xl:hidden">-</span>}
        </span>
        {/* Below 1280 the place and the time stand under each other. */}
        <span className="block xl:hidden">{formatWhen(createdAt)}</span>
      </div>
      <div role="cell" className="text-sm text-slate max-xl:hidden">
        {formatWhen(createdAt)}
      </div>
      <div role="cell" className="relative z-10 max-xl:col-start-2 max-xl:row-start-1">
        <EnquiryStatusSelect
          isBadge
          label={`Status of ${name}`}
          status={status}
          canFollowUp={canFollowUp}
          onChange={onStatus}
        />
      </div>
      <div
        role="cell"
        className="flex items-center gap-2 max-xl:col-start-2 max-xl:row-start-3 max-xl:justify-end"
      >
        <EnquiryContact enquiry={enquiry} companyName={companyName} />
        <span aria-hidden className="px-1 text-[0.9375rem] font-semibold text-blue max-xl:hidden">
          View
        </span>
      </div>
    </div>
  );
}
