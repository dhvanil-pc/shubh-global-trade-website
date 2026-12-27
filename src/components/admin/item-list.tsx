"use client";

import { ArrowUpDown, ExternalLink, Pencil, Search } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { AdminLink } from "@/components/admin/admin-link";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { OrderList } from "@/components/admin/order-list";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { setPublished } from "@/lib/admin/item-actions";
import type { ItemTable } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";

export interface ListItem {
  id: string;
  name: string;
  detail: string;
  image?: CatalogImage | null;
  isPublished: boolean;
  editHref: string;
  /** The page visitors see, if it has one of its own. */
  publicHref?: string;
  /** What the list can be narrowed to, for example the product a model belongs to. */
  group?: string;
}

interface ItemListProps {
  table: ItemTable;
  /** One of them: "product", "question". */
  noun: string;
  /** False for a list without pictures. */
  hasPhotos?: boolean;
  items: ListItem[];
  orderHint: string;
  /** What the previous page did, for example "Water softener was added." */
  initialNotice: NoticeContent | null;
  /** Adds a dropdown that shows one group at a time. */
  groupFilter?: { label: string; all: string; options: string[] };
}

/** A short list is easier to look through than to search. */
const SEARCH_FROM = 6;
/** More rows appear when asked for, so a long list opens quickly. */
const ROWS_AT_ONCE = 20;

const FILTERS = [
  { key: "all", label: "All" },
  { key: "visible", label: "On website" },
  { key: "hidden", label: "Hidden" },
] as const;
type Filter = (typeof FILTERS)[number]["key"];

const matches = (item: ListItem, filter: Filter) =>
  filter === "all" || item.isPublished === (filter === "visible");

export function ItemList({
  table,
  noun,
  hasPhotos = true,
  items,
  orderHint,
  initialNotice,
  groupFilter,
}: ItemListProps) {
  const [notice, setNotice] = useState<NoticeContent | null>(initialNotice);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [isOrdering, setIsOrdering] = useState(false);
  const [rows, setRows] = useState(ROWS_AT_ONCE);
  const [, startTransition] = useTransition();
  /** The switch moves at once; it goes back by itself if the change could not be saved. */
  const [shown, showChange] = useOptimistic(items, (current, change: { id: string; isPublished: boolean }) =>
    current.map((item) => (item.id === change.id ? { ...item, ...change } : item)),
  );

  function change(item: ListItem, isPublished: boolean, canUndo = true) {
    startTransition(async () => {
      showChange({ id: item.id, isPublished });
      const result = await setPublished(table, item.id, isPublished).catch(() => null);
      setNotice(
        result?.ok
          ? {
              ok: true,
              text: isPublished ? `${item.name} is now on the website.` : `${item.name} is now hidden.`,
              undo: canUndo ? () => change(item, !isPublished, false) : undefined,
            }
          : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
      );
    });
  }

  if (items.length === 0) {
    return (
      <>
        <p className="rounded-card bg-white p-6 text-lg md:p-9">
          You have no {noun}s yet. Press Add {noun} to create the first one.
        </p>
        <Notice notice={notice} onClose={() => setNotice(null)} />
      </>
    );
  }

  if (isOrdering) {
    return (
      <OrderList
        table={table}
        items={items}
        hasPhotos={hasPhotos}
        hint={orderHint}
        onClose={(result) => {
          setIsOrdering(false);
          setNotice(result);
        }}
      />
    );
  }

  function showAll() {
    setFilter("all");
    setGroup("");
    setQuery("");
  }

  const words = query.trim().toLowerCase();
  /** The counts on the tabs and the list both follow the chosen group. */
  const inGroup = shown.filter((item) => !group || item.group === group);
  const visible = inGroup.filter(
    (item) => matches(item, filter) && `${item.name} ${item.detail}`.toLowerCase().includes(words),
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {groupFilter && (
          <div className="w-full sm:w-64">
            <NativeSelect
              aria-label={groupFilter.label}
              value={group}
              onChange={(event) => setGroup(event.target.value)}
            >
              <option value="">{groupFilter.all}</option>
              {groupFilter.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
        <div
          role="group"
          aria-label={`Show ${noun}s`}
          className="flex rounded-control bg-white p-0.5 max-sm:w-full"
        >
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className="min-h-11 rounded-[4px] px-3 font-semibold text-navy hover:bg-mist aria-pressed:bg-navy aria-pressed:text-white max-sm:grow max-sm:px-1.5 max-sm:text-[0.9375rem] md:px-4"
            >
              {label} <span className="figures">({inGroup.filter((item) => matches(item, key)).length})</span>
            </button>
          ))}
        </div>
        {items.length >= SEARCH_FROM && (
          <div className="relative min-w-40 grow basis-40 sm:max-w-xs">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate"
            />
            <Input
              type="search"
              aria-label={`Search ${noun}s`}
              placeholder={`Search ${noun}s`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-11"
            />
          </div>
        )}
        {items.length > 1 && (
          <Button
            type="button"
            variant="ghost"
            className="px-3 hover:bg-stage sm:ml-auto"
            onClick={() => setIsOrdering(true)}
          >
            <ArrowUpDown aria-hidden />
            Change order
          </Button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-card bg-white p-6">
          <p>
            {words
              ? `No ${noun} matches "${query.trim()}".`
              : group && inGroup.length === 0
                ? `${group} has no ${noun}s yet.`
                : `No ${noun} ${filter === "hidden" ? "is hidden" : "is on the website"}.`}
          </p>
          <Button type="button" variant="outline" className="mt-4" onClick={showAll}>
            Show all {noun}s
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.slice(0, rows).map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              hasPhoto={hasPhotos}
              onChange={(isPublished) => change(item, isPublished)}
            />
          ))}
        </ul>
      )}
      {visible.length > rows && (
        <Button
          type="button"
          variant="outline"
          className="mt-4 max-sm:w-full"
          onClick={() => setRows(rows + ROWS_AT_ONCE)}
        >
          Show more ({visible.length - rows} left)
        </Button>
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}

interface ItemRowProps {
  item: ListItem;
  hasPhoto: boolean;
  onChange: (isPublished: boolean) => void;
}

/** The whole row opens the item. The switch and the website link sit above that and work on their own. */
function ItemRow({ item, hasPhoto, onChange }: ItemRowProps) {
  return (
    <li className="group relative flex flex-wrap items-center gap-x-4 gap-y-3 rounded-card bg-white p-3.5 md:gap-x-6 md:p-4">
      {hasPhoto && (
        <CatalogPhoto
          image={item.image ?? undefined}
          decorative
          stage
          sizes="88px"
          className={cn("size-16 shrink-0 rounded-control md:size-22", !item.image && "[&_p]:hidden")}
        />
      )}
      <div className="min-w-0 flex-1 basis-40">
        <h2 className="text-lg leading-snug md:text-xl">
          <AdminLink
            href={item.editHref}
            className="group-hover:text-blue after:absolute after:inset-0 after:rounded-card"
          >
            {item.name}
          </AdminLink>
        </h2>
        <p
          className={cn(
            "mt-0.5 line-clamp-2 text-slate max-md:text-[0.9375rem]",
            !hasPhoto && "max-md:line-clamp-1",
          )}
        >
          {item.detail}
        </p>
      </div>
      <div className="flex items-center gap-2 max-md:w-full max-md:justify-between max-md:border-t max-md:border-line max-md:pt-3 md:gap-4">
        <label className="relative z-10 flex min-h-11 cursor-pointer items-center gap-2.5 md:w-36">
          <Switch
            checked={item.isPublished}
            onCheckedChange={onChange}
            aria-label={`Show ${item.name} on the website`}
          />
          <span
            aria-hidden
            className={cn("font-semibold whitespace-nowrap", item.isPublished ? "text-blue" : "text-slate")}
          >
            {item.isPublished ? "On website" : "Hidden"}
          </span>
        </label>
        <div className="flex items-center justify-end gap-2 md:w-44">
          {item.isPublished && item.publicHref && (
            <Button asChild variant="ghost" size="sm" className="relative z-10 px-3 max-[359px]:hidden">
              <a
                href={item.publicHref}
                target="_blank"
                rel="noopener"
                aria-label={`See ${item.name} on the website`}
              >
                <ExternalLink aria-hidden />
                {/* Narrow phones have room for the arrow only. */}
                <span className="max-[389px]:hidden">See</span>
              </a>
            </Button>
          )}
          <Button asChild variant="outline" size="sm" className="relative z-10 px-4">
            <AdminLink href={item.editHref} aria-label={`Edit ${item.name}`}>
              <Pencil aria-hidden />
              Edit
            </AdminLink>
          </Button>
        </div>
      </div>
    </li>
  );
}
