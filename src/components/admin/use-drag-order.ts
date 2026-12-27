"use client";

import { useEffect, useRef, useState } from "react";

interface DragOrder {
  listRef: React.RefObject<HTMLElement | null>;
  isGrid: boolean;
  order: { id: string }[];
  onMove: (from: number, to: number) => void;
}

/** So close to the edge of the screen, the page scrolls along. */
const EDGE = 90;
const SCROLL_STEP = 10;

/**
 * Dragging with a mouse, a pen or a finger, without a library. The item takes its new place while it is moved,
 * so what is on screen is always the order that will be saved.
 */
export function useDragOrder({ listRef, isGrid, order, onMove }: DragOrder) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const latest = useRef({ order, onMove });
  useEffect(() => {
    latest.current = { order, onMove };
  });

  useEffect(() => {
    if (!draggedId) return;
    let pointer: { x: number; y: number } | null = null;

    function follow() {
      if (!pointer) return;
      const { x, y } = pointer;
      const { order: now, onMove: place } = latest.current;
      const from = now.findIndex(({ id }) => id === draggedId);
      const to = [...(listRef.current?.children ?? [])].findIndex((item) => {
        const box = item.getBoundingClientRect();
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
      });
      if (from < 0 || to < 0 || to === from) return;
      // Rows can differ in height: only past the middle, or two rows would keep changing places.
      const box = listRef.current?.children[to].getBoundingClientRect();
      const middle = box ? box.top + box.height / 2 : y;
      if (!isGrid && (to > from ? y < middle : y > middle)) return;
      place(from, to);
    }
    const onPointerMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      follow();
    };
    const stop = () => setDraggedId(null);

    let frame = requestAnimationFrame(function scroll() {
      const step = !pointer || pointer.y > EDGE ? 0 : -SCROLL_STEP;
      const down = pointer && pointer.y > window.innerHeight - EDGE ? SCROLL_STEP : 0;
      if (step || down) {
        window.scrollBy(0, step + down);
        follow();
      }
      frame = requestAnimationFrame(scroll);
    });
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [draggedId, isGrid, listRef]);

  const handleProps = (id: string) => ({
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      // Otherwise a finger keeps sending its moves to the handle, which changes place itself.
      (event.target as Element).releasePointerCapture?.(event.pointerId);
      setDraggedId(id);
    },
  });

  return { draggedId, handleProps };
}
