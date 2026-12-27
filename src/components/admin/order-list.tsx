"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";
import type { NoticeContent } from "@/components/admin/notice";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { saveOrder } from "@/lib/admin/item-actions";
import type { ItemTable } from "@/lib/admin/queries";
import type { CatalogImage } from "@/types/catalog";

interface OrderListProps {
  table: ItemTable | "categories";
  items: { id: string; name: string; image?: CatalogImage | null }[];
  hasPhotos?: boolean;
  hint: string;
  onClose: (notice: NoticeContent | null) => void;
}

/** Moves items up and down. Nothing changes on the website until "Save order" is pressed. */
export function OrderList({ table, items, hasPhotos = true, hint, onClose }: OrderListProps) {
  const [order, setOrder] = useState(items);
  const [spoken, setSpoken] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const listRef = useRef<HTMLOListElement>(null);

  function move(index: number, step: 1 | -1) {
    const target = index + step;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    flushSync(() => {
      setOrder(next);
      setSpoken(`${next[target].name} is now number ${target + 1} of ${next.length}.`);
    });
    // The buttons travel with the row, so keyboard users stay on the item they are moving.
    const buttons = listRef.current?.children[target].querySelectorAll("button");
    const pressed = buttons?.[step === -1 ? 0 : 1];
    (pressed?.disabled ? buttons?.[step === -1 ? 1 : 0] : pressed)?.focus();
  }

  function save() {
    setProblem(null);
    startTransition(async () => {
      const result = await saveOrder(
        table,
        order.map((item) => item.id),
      ).catch(() => null);
      // In a transition, so the list comes back together with its new order and not a moment before it.
      if (result?.ok) startTransition(() => onClose({ ok: true, text: "The new order is saved." }));
      else setProblem(result?.message ?? "The order was not saved. Check your connection and try again.");
    });
  }

  return (
    <div data-save-bar="">
      <UnsavedGuard isDirty={!isPending && order.some((item, index) => item !== items[index])} />
      <h2 className="text-h3">Change the order</h2>
      <p className="mt-1 mb-4 max-w-[60ch]">{hint}</p>
      <ol ref={listRef} className="space-y-2">
        {order.map((item, index) => (
          <li key={item.id} className="flex items-center gap-3 rounded-card bg-white p-2.5 md:gap-4 md:pr-4">
            <span className="figures w-7 shrink-0 text-center text-lg text-blue">{index + 1}</span>
            {hasPhotos && (
              <CatalogPhoto
                image={item.image ?? undefined}
                decorative
                stage
                sizes="56px"
                className="size-14 shrink-0 rounded-control max-[23rem]:hidden [&_p]:hidden"
              />
            )}
            <span className="min-w-0 grow leading-snug font-semibold text-navy">{item.name}</span>
            <div className="flex shrink-0 gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={index === 0}
                aria-label={`Move ${item.name} up`}
                onClick={() => move(index, -1)}
              >
                <ArrowUp aria-hidden />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={index === order.length - 1}
                aria-label={`Move ${item.name} down`}
                onClick={() => move(index, 1)}
              >
                <ArrowDown aria-hidden />
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {spoken}
      </p>
      <div className="sticky bottom-0 z-20 -mx-5 mt-5 border-t border-line bg-white px-5 py-3 md:mx-0 md:rounded-t-card md:border-x">
        {problem && (
          <Alert variant="destructive" className="mb-3">
            {problem}
          </Alert>
        )}
        <div className="flex gap-3">
          <Button type="button" isBusy={isPending} onClick={save} className="max-md:grow">
            {isPending ? "Saving..." : "Save order"}
          </Button>
          <Button type="button" variant="outline" disabled={isPending} onClick={() => onClose(null)}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
