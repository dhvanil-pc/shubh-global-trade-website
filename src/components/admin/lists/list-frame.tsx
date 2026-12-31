"use client";

import { ArrowUpDown, LayoutGrid, List, Plus } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { AdminLink } from "@/components/admin/admin-link";
import { EmptyList, FilterSelect, FilterTabs, Pager, SearchBox } from "@/components/admin/lists/list-tools";
import { useListState } from "@/components/admin/lists/use-list-state";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { OrderList } from "@/components/admin/order-list";
import { Button } from "@/components/ui/button";
import { setPublished } from "@/lib/admin/item-actions";
import type { ItemTable } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";
import type { SizedImage } from "@/types/site";

/** What every list needs to know about an item. Each list adds what it shows. */
export interface ListItem {
  id: string;
  name: string;
  isPublished: boolean;
  createdAt: string;
  image: CatalogImage | SizedImage | null;
}

export type ListView = "grid" | "list";

interface ListFrameProps<Item extends ListItem> {
  table: ItemTable;
  /** One of them: "product", "question". */
  noun: string;
  items: Item[];
  /** Where a new one is made. */
  addHref: string;
  /** What the previous page did, for example "Water softener was added." */
  initialNotice: NoticeContent | null;
  /** What the order decides on the website. Left out for a list that stands in the order of its dates. */
  orderHint?: string;
  /** The words the search looks through. */
  searchIn: (item: Item) => string;
  /** Adds a dropdown that shows one group at a time. */
  group?: {
    /** Its name in the address. */
    param: string;
    label: string;
    all: string;
    options: { value: string; label: string }[];
    of: (item: Item) => string;
    /** Where a new item of this group is made. */
    addHref?: (value: string) => string;
  };
  /** The buttons that show one part of the list. Without them: all, on the website, hidden. */
  tabs?: readonly ListTab<Item>[];
  /** The orders to choose from. The first is the order the items come in. */
  sorts?: readonly { value: string; label: string }[];
  /** What to say after the switch of an item was pressed. */
  changeText?: (item: Item, isPublished: boolean) => string;
  /** Pictures or rows, for lists that offer both. The first is the usual one. */
  views?: [ListView, ListView];
  pageSize?: number;
  /** How the items look while their order is changed. */
  orderAs?: "rows" | "photos" | "logos";
  children: (shown: Item[], tools: ListTools<Item>) => React.ReactNode;
}

export interface ListTools<Item> {
  /** Shows or hides an item on the website, at once. */
  change: (item: Item, isPublished: boolean) => void;
  view: ListView;
  group: string;
  /** A search or a filter is on, so not everything shows. */
  isNarrowed: boolean;
  setGroup: (value: string) => void;
}

export interface ListTab<Item> {
  key: string;
  label: string;
  /** What an item of this part is: "hidden". For the sentence that says that there is none. */
  is: string;
  has: (item: Item) => boolean;
}

const TABS: readonly ListTab<ListItem>[] = [
  { key: "all", label: "All", is: "here", has: () => true },
  { key: "visible", label: "On website", is: "on the website", has: (item) => item.isPublished },
  { key: "hidden", label: "Hidden", is: "hidden", has: (item) => !item.isPublished },
];

const SORTS = [
  { value: "website", label: "Website order" },
  { value: "name", label: "Name, A to Z" },
  { value: "newest", label: "Newest first" },
];

const changedText = (item: ListItem, isPublished: boolean) =>
  isPublished ? `${item.name} is now on the website.` : `${item.name} is now hidden.`;

function sorted<Item extends ListItem>(items: Item[], sort: string): Item[] {
  if (sort === "name") return items.toSorted((one, other) => one.name.localeCompare(other.name, "en"));
  if (sort === "newest")
    return items.toSorted((one, other) => (other.createdAt ?? "").localeCompare(one.createdAt ?? ""));
  return items;
}

/**
 * Everything the lists of the panel share: search, filters with their numbers, order, pages, showing and hiding,
 * and messages. What an item looks like is up to each list.
 */
export function ListFrame<Item extends ListItem>(props: ListFrameProps<Item>) {
  const { table, noun, items, addHref, initialNotice, orderHint, searchIn, group, views, orderAs } = props;
  const { tabs = TABS, sorts = SORTS, changeText = changedText } = props;
  const pageSize = props.pageSize ?? 20;
  const groupParam = group?.param ?? "group";
  const [state, setState] = useListState<Record<string, string>>({
    q: "",
    show: "all",
    [groupParam]: "",
    sort: sorts[0].value,
    view: views?.[0] ?? "list",
    page: "1",
  });
  const [notice, setNotice] = useState<NoticeContent | null>(initialNotice);
  const [isOrdering, setIsOrdering] = useState(false);
  const [, startTransition] = useTransition();
  /** The switch moves at once; it goes back by itself if the change could not be saved. */
  const [current, showChange] = useOptimistic(items, (all, change: { id: string; isPublished: boolean }) =>
    all.map((item) => (item.id === change.id ? { ...item, ...change } : item)),
  );

  function change(item: Item, isPublished: boolean, canUndo = true) {
    startTransition(async () => {
      showChange({ id: item.id, isPublished });
      const result = await setPublished(table, item.id, isPublished).catch(() => null);
      setNotice(
        result?.ok
          ? {
              ok: true,
              text: changeText(item, isPublished),
              undo: canUndo ? () => change(item, !isPublished, false) : undefined,
            }
          : { ok: false, text: result?.message ?? "The change was not saved. Try again." },
      );
    });
  }

  if (items.length === 0) {
    return (
      <>
        <EmptyList
          action={
            <Button asChild>
              <AdminLink href={addHref}>
                <Plus aria-hidden />
                Add the first {noun}
              </AdminLink>
            </Button>
          }
        >
          You have no {noun}s yet.
        </EmptyList>
        <Notice notice={notice} onClose={() => setNotice(null)} />
      </>
    );
  }

  if (isOrdering && orderHint) {
    return (
      <OrderList
        table={table}
        items={items}
        look={orderAs}
        hint={orderHint}
        onClose={(result) => {
          setIsOrdering(false);
          setNotice(result);
        }}
      />
    );
  }

  const tab = tabs.find(({ key }) => key === state.show) ?? tabs[0];
  const view: ListView = views?.includes(state.view as ListView) ? (state.view as ListView) : "list";
  const chosen = group?.options.some(({ value }) => value === state[groupParam]) ? state[groupParam] : "";
  const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  /** The numbers on the filters follow the search and the chosen group. */
  const found = current.filter((item) => {
    const text = searchIn(item).toLowerCase();
    return (!chosen || group?.of(item) === chosen) && words.every((word) => text.includes(word));
  });
  const wanted = sorted(found.filter(tab.has), state.sort);
  const page = Math.min(
    Math.max(1, Number(state.page) || 1),
    Math.max(1, Math.ceil(wanted.length / pageSize)),
  );
  const options = tabs.map(({ key, label, has }) => ({ key, label, count: found.filter(has).length }));
  const showAll = () => setState({ q: "", show: "all", [groupParam]: "" });
  const isEmptyGroup = Boolean(chosen) && words.length === 0 && found.length === 0;

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center gap-2">
        {/* With two views there is too much for one row of a laptop, so the search gets a row of its own. */}
        <div
          className={cn(
            "contents",
            views && "sm:flex sm:flex-wrap sm:gap-2 sm:max-[100rem]:basis-full min-[100rem]:grow",
          )}
        >
          <SearchBox
            label={`Search ${noun}s`}
            value={state.q}
            onSearch={(q) => setState({ q })}
            className={cn("sm:max-w-80", views && "max-sm:min-w-36 max-sm:basis-36")}
          />
          {group && (
            <FilterSelect
              label={group.label}
              value={chosen}
              onChange={(value) => setState({ [groupParam]: value })}
              options={[{ value: "", label: group.all }, ...group.options]}
              className="max-sm:order-2"
            />
          )}
        </div>
        <FilterTabs
          label={`Show ${noun}s`}
          value={tab.key}
          onChange={(show) => setState({ show })}
          options={options}
          className={cn(group && "max-sm:hidden")}
        />
        {/* On a phone it shares a row with the groups. */}
        {group && (
          <FilterSelect
            label={`Show ${noun}s`}
            value={tab.key}
            onChange={(show) => setState({ show })}
            options={options.map(({ key, label, count }) => ({ value: key, label: `${label} (${count})` }))}
            className="basis-28 max-sm:order-2 sm:hidden"
          />
        )}
        {items.length > 1 && (
          <div className="contents items-center gap-2 sm:flex sm:grow sm:justify-end">
            <FilterSelect
              label={`Sort ${noun}s`}
              value={sorts.some(({ value }) => value === state.sort) ? state.sort : sorts[0].value}
              onChange={(sort) => setState({ sort })}
              options={sorts}
              className="max-sm:order-3 sm:max-w-40"
            />
            {orderHint && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="hover:bg-stage max-sm:order-3"
                onClick={() => setIsOrdering(true)}
              >
                <ArrowUpDown aria-hidden />
                Change order
              </Button>
            )}
            {views && <ViewSwitch view={view} onChange={(next) => setState({ view: next })} />}
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        {words.length > 0 && `${wanted.length} found`}
      </p>

      {wanted.length === 0 ? (
        <EmptyList
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              {isEmptyGroup && group?.addHref && (
                <Button asChild>
                  <AdminLink href={group.addHref(chosen)}>
                    <Plus aria-hidden />
                    Add {noun}
                  </AdminLink>
                </Button>
              )}
              <Button type="button" variant="outline" onClick={showAll}>
                Show all {noun}s
              </Button>
            </div>
          }
        >
          {words.length > 0
            ? `No ${noun} matches "${state.q.trim()}".`
            : isEmptyGroup
              ? `${group?.options.find(({ value }) => value === chosen)?.label} has no ${noun}s yet.`
              : `No ${noun} is ${tab.is}.`}
        </EmptyList>
      ) : (
        props.children(wanted.slice((page - 1) * pageSize, page * pageSize), {
          change,
          view,
          group: chosen,
          isNarrowed: words.length > 0 || tab !== tabs[0],
          setGroup: (value) => setState({ [groupParam]: value }),
        })
      )}
      <Pager
        page={page}
        pageSize={pageSize}
        total={wanted.length}
        onPage={(next) => {
          setState({ page: String(next) });
          window.scrollTo({ top: 0 });
        }}
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}

const VIEWS = {
  grid: { label: "Show as pictures", Icon: LayoutGrid },
  list: { label: "Show as a list", Icon: List },
};

function ViewSwitch({ view, onChange }: { view: ListView; onChange: (view: ListView) => void }) {
  return (
    <div
      role="group"
      aria-label="View"
      className="flex rounded-control border border-line bg-white p-0.5 max-sm:order-1"
    >
      {(["grid", "list"] as const).map((key) => {
        const { label, Icon } = VIEWS[key];
        return (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            aria-label={label}
            title={label}
            onClick={() => onChange(key)}
            className="grid size-11 place-items-center rounded-[4px] text-navy transition-colors duration-150 not-aria-pressed:hover:bg-mist aria-pressed:bg-navy aria-pressed:text-white lg:size-9"
          >
            <Icon aria-hidden className="size-4.5" />
          </button>
        );
      })}
    </div>
  );
}
