"use client";

import { useState } from "react";
import { SearchBox } from "@/components/admin/lists/list-tools";
import { Thumbnail } from "@/components/admin/lists/list-row";
import type { CatalogImage } from "@/types/catalog";
import type { SizedImage } from "@/types/site";

/** A longer list gets a search box. */
const SEARCH_FROM = 9;

export interface Choice {
  id: string;
  name: string;
  image: CatalogImage | SizedImage | null;
  /** Under the name, for something visitors do not see now: "Hidden" or "Goes live tomorrow". */
  note?: string;
}

interface ChoiceListProps {
  /** Said to screen readers, and in the search box: "products". */
  noun: string;
  choices: Choice[];
  /** The chosen ids, in the order they were ticked. */
  value: string[];
  max: number;
  error?: string;
  onChange: (ids: string[]) => void;
}

/** Things with a tick box each. They show on the website in the order they were ticked. */
export function ChoiceList({ noun, choices, value, max, error, onChange }: ChoiceListProps) {
  const [words, setWords] = useState("");
  const isFull = value.length >= max;
  const found = choices.filter(({ name }) => name.toLowerCase().includes(words.trim().toLowerCase()));
  if (choices.length === 0) return <p className="text-slate">There are no {noun} yet.</p>;
  return (
    <fieldset className="space-y-3" aria-invalid={Boolean(error) || undefined}>
      <legend className="sr-only">Choose {noun}</legend>
      {choices.length > SEARCH_FROM && (
        <SearchBox label={`Search ${noun}`} value={words} onSearch={setWords} className="max-w-sm" />
      )}
      <ul className="grid gap-2 md:grid-cols-2">
        {found.map(({ id, name, image, note }) => {
          const place = value.indexOf(id);
          return (
            <li key={id}>
              <label className="flex h-full min-h-14 cursor-pointer items-center gap-3 rounded-control border border-line p-2 pl-3 transition-colors duration-150 not-has-disabled:hover:border-blue has-checked:border-blue has-checked:bg-mist has-disabled:cursor-not-allowed has-disabled:opacity-60">
                <input
                  type="checkbox"
                  checked={place >= 0}
                  disabled={isFull && place < 0}
                  onChange={() =>
                    onChange(place >= 0 ? value.filter((chosen) => chosen !== id) : [...value, id])
                  }
                  className="size-5 shrink-0 accent-blue"
                />
                <Thumbnail image={image} className="size-10" />
                <span className="min-w-0">
                  <span className="block leading-snug font-semibold text-navy">{name}</span>
                  {note && <span className="block text-sm text-slate">{note}</span>}
                </span>
                {place >= 0 && value.length > 1 && (
                  <span className="figures mr-1 ml-auto shrink-0 text-sm font-semibold text-blue">
                    <span className="sr-only">Number </span>
                    {place + 1}
                  </span>
                )}
              </label>
            </li>
          );
        })}
      </ul>
      {found.length === 0 && <p className="text-slate">Nothing has &quot;{words}&quot; in its name.</p>}
      <p role="status" className="text-sm text-slate">
        {value.length === 0 ? "None chosen" : `${value.length} chosen`}
        {isFull && `. That is the most, so take one out to choose another.`}
      </p>
      {error && <p className="text-sm font-medium text-error">{error}</p>}
    </fieldset>
  );
}
