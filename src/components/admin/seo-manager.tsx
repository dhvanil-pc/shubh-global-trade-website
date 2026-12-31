"use client";

import { ChevronLeft, ExternalLink, Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GooglePreview } from "@/components/admin/google-preview";
import { EmptyList, FilterTabs, SearchBox } from "@/components/admin/lists/list-tools";
import { RowList } from "@/components/admin/lists/list-row";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { ItemSeoForm, PageSeoForm, WebsiteSeoForm } from "@/components/admin/seo-forms";
import { Button } from "@/components/ui/button";
import type { ItemSeo } from "@/lib/admin/queries";
import {
  itemEntry,
  pageEntry,
  remarksOn,
  textOf,
  titleOf,
  type SeoEntry,
  type SeoPart,
} from "@/lib/admin/seo-entries";
import { cn } from "@/lib/utils";
import type { PageSeo, WebsiteSeo } from "@/types/site";

export interface NamedPage extends PageSeo {
  name: string;
}

interface SeoManagerProps {
  pages: NamedPage[];
  products: ItemSeo[];
  services: ItemSeo[];
  posts: ItemSeo[];
  website: WebsiteSeo;
  companyName: string;
  /** From the address, for example from the link on a product form. */
  start: { part?: string; edit?: string };
}

type Part = SeoPart | "website";

const LABELS: Record<Part, string> = {
  pages: "Pages",
  products: "Products",
  services: "Services",
  posts: "Blog posts",
  website: "Website",
};
const isPart = (value: string | undefined): value is Part => value !== undefined && value in LABELS;

/** A shorter list is seen at a glance. */
const SEARCH_FROM = 6;

/** Everything search engines and shared links show, in five parts. One entry at a time is open for editing. */
export function SeoManager(props: SeoManagerProps) {
  const { pages, products, services, posts, website, companyName, start } = props;
  const entries = [
    ...pages.map(pageEntry),
    ...products.map((item) => itemEntry("products", item, companyName)),
    ...services.map((item) => itemEntry("services", item, companyName)),
    ...posts.map((item) => itemEntry("posts", item, companyName)),
  ];
  const [part, setPart] = useState<Part>(isPart(start.part) ? start.part : "pages");
  const [openKey, setOpenKey] = useState<string | null>(start.edit ?? null);
  const [words, setWords] = useState("");
  const [notice, setNotice] = useState<NoticeContent | null>(null);
  /** The row that was open last. It takes the focus again, so nobody has to look for their place. */
  const lastKey = useRef<string | null>(null);

  const own = entries.filter((entry) => entry.part === part);
  const open = own.find((entry) => entry.key === openKey);
  const shown = own.filter((entry) =>
    `${entry.name} ${titleOf(entry)} ${textOf(entry)}`.toLowerCase().includes(words.toLowerCase()),
  );

  useEffect(() => {
    if (open || !lastKey.current) return;
    document.getElementById(`edit-${lastKey.current}`)?.focus();
    lastKey.current = null;
  }, [open]);

  /** The form takes the place of the list, so it starts at its top and not where the list was scrolled to. */
  function edit(entry: SeoEntry) {
    setNotice(null);
    setOpenKey(entry.key);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function close(entry: SeoEntry, isSaved: boolean) {
    lastKey.current = entry.key;
    setOpenKey(null);
    if (isSaved) setNotice({ ok: true, text: `${entry.name} is saved.` });
  }

  if (open) {
    const page = pages.find(({ path }) => path === open.key);
    const props = {
      entry: open,
      usualPicture: website.shareImage,
      onClose: (isSaved: boolean) => close(open, isSaved),
    };
    return (
      <>
        <EditorHeading entry={open} part={LABELS[part]} onBack={() => close(open, false)} />
        {page ? <PageSeoForm page={page} {...props} /> : <ItemSeoForm {...props} />}
      </>
    );
  }

  const count = (key: SeoPart) => entries.filter((entry) => entry.part === key).length;
  const home = entries[0];
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2.5 md:mb-4">
        {/* Leaving the Website form with unsaved words asks first, as a link does. */}
        <div data-leave="" className="max-sm:w-full">
          <FilterTabs<Part>
            label="What to change"
            value={part}
            onChange={(next) => {
              setPart(next);
              setWords("");
            }}
            options={[
              { key: "pages", label: LABELS.pages, count: count("pages") },
              { key: "products", label: LABELS.products, count: count("products") },
              { key: "services", label: LABELS.services, count: count("services") },
              { key: "posts", label: LABELS.posts, count: count("posts") },
              { key: "website", label: LABELS.website },
            ]}
          />
        </div>
        {part !== "website" && own.length >= SEARCH_FROM && (
          <SearchBox
            key={part}
            label={`Search ${LABELS[part].toLowerCase()}`}
            value={words}
            onSearch={setWords}
            className="sm:max-w-sm"
          />
        )}
      </div>

      {part === "website" ? (
        <WebsiteSeoForm
          website={website}
          home={{ address: home.address, title: titleOf(home), text: textOf(home) }}
        />
      ) : own.length === 0 ? (
        <EmptyList>There are no {LABELS[part].toLowerCase()} yet.</EmptyList>
      ) : shown.length === 0 ? (
        <EmptyList
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => setWords("")}>
              Show all
            </Button>
          }
        >
          Nothing found for &quot;{words}&quot;.
        </EmptyList>
      ) : (
        <RowList>
          {shown.map((entry) => (
            <EntryRow key={entry.key} entry={entry} all={entries} onEdit={() => edit(entry)} />
          ))}
        </RowList>
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}

/** One entry of the list: its name, how it looks in Google, and what to know about it. */
function EntryRow({ entry, all, onEdit }: { entry: SeoEntry; all: SeoEntry[]; onEdit: () => void }) {
  const remarks = remarksOn(entry, all);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 px-3.5 py-3 transition-colors duration-150 hover:bg-canvas md:px-4 lg:grid-cols-[13rem_minmax(0,1fr)_auto] lg:gap-x-6">
      <div className="min-w-0 self-center lg:self-start">
        <h2 className="text-lg leading-snug">{entry.name}</h2>
        {remarks.length > 0 && (
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {remarks.map(({ text, isProblem }) => (
              <li
                key={text}
                className={cn(
                  "rounded-full px-2 py-0.5 text-sm",
                  isProblem ? "bg-orange-soft font-medium text-orange" : "bg-canvas text-slate",
                )}
              >
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
      <GooglePreview
        isWide
        address={entry.address}
        title={titleOf(entry) || "No title yet"}
        text={textOf(entry) || "No text yet"}
        className="max-lg:col-span-2 max-lg:row-start-2"
      />
      <Button
        id={`edit-${entry.key}`}
        type="button"
        variant="outline"
        size="sm"
        className="px-3.5"
        aria-label={`Edit ${entry.name}`}
        onClick={onEdit}
      >
        <Pencil aria-hidden className="size-4!" />
        Edit
      </Button>
    </li>
  );
}

function EditorHeading({ entry, part, onBack }: { entry: SeoEntry; part: string; onBack: () => void }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 md:mb-4">
      <Button type="button" variant="ghost" size="sm" data-leave="" onClick={onBack} className="-ml-3">
        <ChevronLeft aria-hidden />
        All {part.toLowerCase()}
      </Button>
      <h2 className="min-w-0 flex-1 basis-40 text-panel">{entry.name}</h2>
      {entry.isPublished && (
        <Button asChild variant="outline" size="sm">
          <a href={entry.address} target="_blank" rel="noopener">
            <ExternalLink aria-hidden className="size-4!" />
            View page
            <span className="sr-only"> on the website, in a new tab</span>
          </a>
        </Button>
      )}
    </div>
  );
}
