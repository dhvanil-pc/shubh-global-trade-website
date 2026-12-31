"use client";

import { Bold, Heading2, Link2, List, type LucideIcon } from "lucide-react";
import type { LinkGroup } from "@/components/admin/faq-form";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";

interface TextToolsProps {
  /** The id of the box with the text. */
  boxId: string;
  onChange: (text: string) => void;
  linkGroups: LinkGroup[];
}

/** What stands before a line, or around the chosen words. The words are chosen again afterwards. */
const TOOLS: { label: string; icon: LucideIcon; change: (words: string) => [string, string, string] }[] = [
  { label: "Heading", icon: Heading2, change: (words) => ["\n\n## ", words || "Heading", "\n\n"] },
  {
    label: "List",
    icon: List,
    change: (words) => ["\n\n- ", (words || "First point").split(/\n+/).join("\n- "), "\n\n"],
  },
  { label: "Bold", icon: Bold, change: (words) => ["**", words || "bold words", "**"] },
];

/** Buttons above the text of a post, so nobody has to remember the marks. */
export function TextTools({ boxId, onChange, linkGroups }: TextToolsProps) {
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
