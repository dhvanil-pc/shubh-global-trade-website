"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";

/** The tools above every list: search, filters, order and pages. One look for the whole panel. */

const TYPING_PAUSE_MS = 200;

interface SearchBoxProps {
  label: string;
  /** Only where the label alone does not say what can be found. */
  placeholder?: string;
  value: string;
  onSearch: (words: string) => void;
  className?: string;
}

/** Searches while typing, after a short pause. Enter searches at once. */
export function SearchBox({ label, placeholder = label, value, onSearch, className }: SearchBoxProps) {
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // "Show all" empties the search from outside.
  if (value !== seen) {
    setSeen(value);
    if (value !== text.trim()) setText(value);
  }
  useEffect(() => () => clearTimeout(timer.current), []);

  function search(words: string, pause: number) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(words.trim()), pause);
  }

  return (
    <div className={cn("relative min-w-48 grow basis-56", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-slate"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          search(event.target.value, TYPING_PAUSE_MS);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          // Inside a form, Enter would save it.
          event.preventDefault();
          search(text, 0);
        }}
        className="border-line pl-9.5"
      />
    </div>
  );
}

interface FilterSelectProps<Value extends string> {
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  options: readonly { value: Value; label: string }[];
  className?: string;
}

/** A dropdown above a list, for example to choose a category or the order. */
export function FilterSelect<Value extends string>(props: FilterSelectProps<Value>) {
  const { label, value, onChange, options, className } = props;
  return (
    <div className={cn("grow basis-36 sm:max-w-52", className)}>
      <NativeSelect
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as Value)}
        className="truncate border-line pr-9"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}

interface FilterTabsProps<Key extends string> {
  label: string;
  value: Key;
  onChange: (value: Key) => void;
  options: readonly { key: Key; label: string; count?: number }[];
  className?: string;
}

/** Buttons beside each other, of which one is chosen, each with the number of rows behind it. */
export function FilterTabs<Key extends string>(props: FilterTabsProps<Key>) {
  const { label, value, onChange, options, className } = props;
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex rounded-control border border-line bg-white p-0.5 max-sm:w-full max-sm:flex-wrap",
        className,
      )}
    >
      {options.map(({ key, label: name, count }) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className="min-h-11 rounded-[4px] px-3 text-base leading-tight font-semibold whitespace-nowrap text-navy transition-colors duration-150 not-aria-pressed:hover:bg-mist aria-pressed:bg-navy aria-pressed:text-white max-sm:grow max-sm:px-1.5 max-sm:text-[0.9375rem] lg:min-h-9"
        >
          {name}
          {count !== undefined && (
            // Four names with their numbers do not fit on one line of a small phone.
            <span className={cn("figures", options.length > 3 && "max-[24.25rem]:hidden")}> ({count})</span>
          )}
        </button>
      ))}
    </div>
  );
}

interface PagerProps {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
  isBusy?: boolean;
}

/** "21 to 40 of 57" with the pages before and after. Not there while everything fits on one page. */
export function Pager({ page, pageSize, total, onPage, isBusy }: PagerProps) {
  if (total <= pageSize) return null;
  const first = (page - 1) * pageSize + 1;
  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="figures text-slate">
        {first} to {Math.min(first + pageSize - 1, total)} of {total}
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1 || isBusy}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft aria-hidden />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={first + pageSize > total || isBusy}
          onClick={() => onPage(page + 1)}
        >
          Next
          <ChevronRight aria-hidden />
        </Button>
      </div>
    </nav>
  );
}

/** A list that shows nothing says why, and how to see everything again. */
export function EmptyList({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="admin-card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <p className="max-w-[52ch] text-slate">{children}</p>
      {action}
    </div>
  );
}
