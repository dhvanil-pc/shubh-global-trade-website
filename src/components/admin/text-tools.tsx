"use client";

import {
  Bold,
  Heading2,
  Heading3,
  Info,
  Link2,
  List,
  ListOrdered,
  Quote,
  Table,
  TriangleAlert,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { LinkGroup } from "@/components/admin/faq-form";
import { TextPhoto } from "@/components/admin/text-photo";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";

interface TextToolsProps {
  /** The id of the box with the text. */
  boxId: string;
  onChange: (text: string) => void;
  linkGroups: LinkGroup[];
  /** While a photo is being added, saving waits. */
  onBusyChange: (isBusy: boolean) => void;
}

/** Each line of the chosen words gets the mark in front of it. */
const eachLine = (words: string, mark: (index: number) => string) =>
  words
    .split(/\n+/)
    .map((line, index) => mark(index) + line)
    .join("\n");

/** What stands before a line, or around the chosen words. The words are chosen again afterwards. */
const TOOLS: { label: string; icon: LucideIcon; change: (words: string) => [string, string, string] }[] = [
  { label: "Heading", icon: Heading2, change: (words) => ["\n\n## ", words || "Heading", "\n\n"] },
  { label: "Small heading", icon: Heading3, change: (words) => ["\n\n### ", words || "Heading", "\n\n"] },
  { label: "Bold", icon: Bold, change: (words) => ["**", words || "bold words", "**"] },
  {
    label: "List",
    icon: List,
    change: (words) => ["\n\n", eachLine(words || "First point", () => "- "), "\n\n"],
  },
  {
    label: "Numbers",
    icon: ListOrdered,
    change: (words) => ["\n\n", eachLine(words || "First step", (index) => `${index + 1}. `), "\n\n"],
  },
  {
    label: "Table",
    icon: Table,
    change: () => ["\n\n", "| Name | Value |\n| First | 1 |\n| Second | 2 |", "\n\n"],
  },
  {
    label: "Info box",
    icon: Info,
    change: (words) => ["\n\n", eachLine(words || "Something important", () => "!! "), "\n\n"],
  },
  {
    label: "Warning box",
    icon: TriangleAlert,
    change: (words) => ["\n\n!! Warning: ", words || "What to be careful about", "\n\n"],
  },
  {
    label: "Steps",
    icon: Workflow,
    change: (words) => ["\n\n!! Flow: ", words || "First step | Second step | Third step", "\n\n"],
  },
  {
    label: "Quote",
    icon: Quote,
    change: (words) => ["\n\n", eachLine(words || "The words of someone else", () => "> "), "\n\n"],
  },
];

/** Buttons above the text of a post, so nobody has to remember the marks. */
export function TextTools({ boxId, onChange, linkGroups, onBusyChange }: TextToolsProps) {
  function put([before, words, after]: [string, string, string]) {
    const box = document.getElementById(boxId) as HTMLTextAreaElement;
    const start = box.value.slice(0, box.selectionStart);
    const end = box.value.slice(box.selectionEnd);
    // A part of its own gets one empty line around it, not two.
    const isPart = before.startsWith("\n");
    const head = isPart ? start.trimEnd() + (start.trim() ? before : before.trimStart()) : start + before;
    const tail = isPart ? after + end.trimStart() : after + end;
    onChange(head + words + tail);
    requestAnimationFrame(() => {
      box.focus();
      box.setSelectionRange(head.length, head.length + words.length);
    });
  }

  function chosenWords() {
    const box = document.getElementById(boxId) as HTMLTextAreaElement;
    return box.value.slice(box.selectionStart, box.selectionEnd).trim();
  }

  return (
    <div role="group" aria-label="Text tools" className="flex flex-wrap items-center gap-2">
      {TOOLS.map(({ label, icon: Icon, change }) => (
        <Button
          key={label}
          type="button"
          variant="outline"
          size="sm"
          className="px-3"
          onClick={() => put(change(chosenWords()))}
        >
          <Icon aria-hidden className="size-4!" />
          {label}
        </Button>
      ))}
      <TextPhoto onPut={(line) => put(["\n\n", line, "\n\n"])} onBusyChange={onBusyChange} />
      <div className="flex min-w-48 grow basis-48 items-center gap-2 sm:max-w-72">
        <Link2 aria-hidden className="size-5 shrink-0 text-blue" />
        <div className="min-w-0 grow">
          <NativeSelect
            aria-label="Add a link to a page"
            value=""
            onChange={(event) => {
              const { value: href, selectedOptions } = event.target;
              put(["[", chosenWords() || selectedOptions[0].text, `](${href})`]);
            }}
          >
            <option value="">Add a link to...</option>
            {linkGroups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.links.map((link) => (
                  <option key={link.href} value={link.href}>
                    {link.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </NativeSelect>
        </div>
      </div>
    </div>
  );
}
