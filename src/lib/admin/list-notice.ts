import type { NoticeContent } from "@/components/admin/notice";

export type ListSearchParams = Promise<{ added?: string | string[]; deleted?: string | string[] }>;

/** After adding or deleting, the form opens the list and the list says what happened. */
export function listNotice(
  { added, deleted }: Awaited<ListSearchParams>,
  items: { id: string; name: string; isPublished: boolean }[],
  /** One of them: "product", "question". */
  noun: string,
): NoticeContent | null {
  if (deleted) return { ok: true, text: `The ${noun} was deleted.` };
  const item = items.find((entry) => entry.id === added);
  if (!item) return null;
  return {
    ok: true,
    text: item.isPublished
      ? `${item.name} was added and is on the website.`
      : `${item.name} was added. It is hidden until you turn on its switch.`,
  };
}
