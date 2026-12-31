import type { NoticeContent } from "@/components/admin/notice";

export type ListSearchParams = Promise<{ added?: string | string[]; deleted?: string | string[] }>;

/** After adding or deleting, the form opens the list and the list says what happened. */
export function listNotice<Item extends { id: string; name: string; isPublished: boolean }>(
  { added, deleted }: Awaited<ListSearchParams>,
  items: Item[],
  /** One of them: "product", "question". */
  noun: string,
  /** What the new one is now, where "on the website" and "hidden" do not say it. */
  addedText: (item: Item) => string = usualText,
): NoticeContent | null {
  if (deleted) return { ok: true, text: `The ${noun} was deleted.` };
  const item = items.find((entry) => entry.id === added);
  if (!item) return null;
  return { ok: true, text: addedText(item) };
}

const usualText = ({ name, isPublished }: { name: string; isPublished: boolean }) =>
  isPublished
    ? `${name} was added and is on the website.`
    : `${name} was added. It is hidden until you turn on its switch.`;
