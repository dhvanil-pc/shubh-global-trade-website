"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, GripVertical } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";
import type { NoticeContent } from "@/components/admin/notice";
import { StickyBar } from "@/components/admin/sticky-bar";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";
import { useDragOrder } from "@/components/admin/use-drag-order";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { saveOrder } from "@/lib/admin/item-actions";
import type { ItemTable } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";
import type { SizedImage } from "@/types/site";

interface OrderItem {
  id: string;
  name: string;
  image?: CatalogImage | SizedImage | null;
}

interface OrderListProps {
  table: ItemTable | "categories" | "blog_categories";
  items: OrderItem[];
  /** Rows, or a grid of photos or logos that looks like the website. */
  look?: "rows" | "photos" | "logos";
  hint: string;
  onClose: (notice: NoticeContent | null) => void;
}

/**
 * Items are dragged by their handle, or moved one place with the two buttons, which also work without a mouse.
 * Nothing changes on the website until "Save order" is pressed.
 */
export function OrderList({ table, items, look = "rows", hint, onClose }: OrderListProps) {
  const [order, setOrder] = useState(items);
  const [spoken, setSpoken] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const listRef = useRef<HTMLOListElement>(null);
  const isGrid = look !== "rows";
  const hasPhotos = items.some(({ image }) => image !== undefined && image !== null);

  function place(from: number, to: number) {
    setOrder((now) => {
      const next = [...now];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  }
  const { draggedId, handleProps } = useDragOrder({ listRef, isGrid, order, onMove: place });

  function move(index: number, step: 1 | -1) {
    const target = index + step;
    flushSync(() => {
      place(index, target);
      setSpoken(`${order[index].name} is now number ${target + 1} of ${order.length}.`);
    });
    // The buttons travel with the item, so keyboard users stay on the one they are moving.
    const buttons = listRef.current?.children[target].querySelectorAll<HTMLButtonElement>("[data-step]");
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

  const isChanged = order.some((item, index) => item.id !== items[index]?.id);

  return (
    <div data-save-bar="">
      <UnsavedGuard isDirty={!isPending && isChanged} />
      <h2 className="text-panel">Change the order</h2>
      <p className="mt-0.5 mb-3.5 max-w-[80ch] text-slate">
        {hint} Drag an item by its handle, or use the arrows.
      </p>
      <ol
        ref={listRef}
        className={cn(
          isGrid
            ? "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
            : "admin-card divide-y divide-line overflow-hidden",
        )}
      >
        {order.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              "flex transition-colors duration-150",
              isGrid
                ? "admin-card flex-col overflow-hidden"
                : "items-center gap-2 py-2 pr-3 pl-1 max-sm:gap-1 md:gap-3",
              draggedId === item.id && "bg-blue-soft shadow-raised",
              draggedId === item.id && isGrid && "outline-2 outline-blue",
            )}
          >
            {!isGrid && <Handle {...handleProps(item.id)} />}
            {!isGrid && <Place value={index + 1} />}
            {hasPhotos && (
              <div className={cn("relative shrink-0", isGrid ? "p-2.5 pb-0" : "max-[23rem]:hidden")}>
                <CatalogPhoto
                  image={
                    item.image ? { fit: look === "rows" ? "cover" : "contain", ...item.image } : undefined
                  }
                  decorative
                  stage={look !== "logos"}
                  sizes={isGrid ? "260px" : "48px"}
                  className={cn(
                    "pointer-events-none rounded-control [&_p]:hidden",
                    look === "rows" && "size-12",
                    look === "photos" && "aspect-[4/3]",
                    look === "logos" && "h-20",
                  )}
                />
              </div>
            )}
            <span
              className={cn(
                "min-w-0 grow leading-snug font-semibold text-navy",
                isGrid && "px-3 pt-2 text-[0.9375rem]",
              )}
            >
              {item.name}
            </span>
            <div
              className={cn("flex shrink-0 items-center gap-1 max-sm:gap-0", isGrid && "px-1.5 pt-1 pb-1.5")}
            >
              {/* Two photos beside each other leave no room for it on the smallest phones. The arrows do the same. */}
              {isGrid && <Handle {...handleProps(item.id)} className="max-[22rem]:hidden" />}
              {isGrid && <Place value={index + 1} />}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                data-step=""
                className={cn(isGrid && "ml-auto")}
                disabled={index === 0}
                aria-label={`Move ${item.name} up`}
                onClick={() => move(index, -1)}
              >
                {isGrid ? <ArrowLeft aria-hidden /> : <ArrowUp aria-hidden />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                data-step=""
                disabled={index === order.length - 1}
                aria-label={`Move ${item.name} down`}
                onClick={() => move(index, 1)}
              >
                {isGrid ? <ArrowRight aria-hidden /> : <ArrowDown aria-hidden />}
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {spoken}
      </p>
      <StickyBar className="mt-4">
        {problem && (
          <Alert variant="destructive" className="mb-2.5">
            {problem}
          </Alert>
        )}
        <div className="flex items-center justify-end gap-2.5">
          <p className="mr-auto text-slate max-sm:hidden">
            {isChanged ? "Not saved yet." : "Nothing changed yet."}
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onClose(null)}
            className="max-sm:grow"
          >
            Cancel
          </Button>
          <Button type="button" isBusy={isPending} onClick={save} className="max-sm:grow">
            {isPending ? "Saving..." : "Save order"}
          </Button>
        </div>
      </StickyBar>
    </div>
  );
}

const Place = ({ value }: { value: number }) => (
  <span className="figures w-6 shrink-0 text-center text-blue">{value}</span>
);

/** Only for the pointer and the finger. The two buttons do the same for everyone else. */
function Handle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      {...props}
      aria-hidden
      title="Drag to move"
      className={cn(
        "grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-control text-control transition-colors duration-150 select-none hover:bg-mist hover:text-blue active:cursor-grabbing max-sm:w-8 lg:h-10 lg:w-8",
        className,
      )}
    >
      <GripVertical className="size-5" />
    </span>
  );
}
