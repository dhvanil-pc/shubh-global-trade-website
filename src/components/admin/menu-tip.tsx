"use client";

import { useState } from "react";

interface Tip {
  text: string;
  /** A second line, such as the email address under a name. */
  more?: string;
  top: number;
  left: number;
  isAbove: boolean;
}

/**
 * The name of an icon in the small menu, for the pointer and for the keyboard. Anything inside with `data-tip` gets
 * one; `data-tip-more` adds a second line. While the menu is wide, only what carries `data-tip-always` has a tip:
 * "true" beside it, "above" over it, where something else stands beside it. It is only for the eye: a screen reader
 * finds the same words in the menu already.
 */
export function useMenuTip() {
  const [tip, setTip] = useState<Tip | null>(null);

  function show(event: React.SyntheticEvent) {
    const target = event.target as Element;
    const place = target.closest<HTMLElement>("[data-tip]");
    const isSmall = place?.closest("[data-small]");
    if (!place || !(isSmall || place.dataset.tipAlways)) return setTip(null);
    const { top, height, left, right } = place.getBoundingClientRect();
    const isAbove = !isSmall && place.dataset.tipAlways === "above";
    setTip({
      text: place.dataset.tip ?? "",
      more: place.dataset.tipMore,
      top: isAbove ? top - 6 : top + height / 2,
      left: isAbove ? left : right + 14,
      isAbove,
    });
  }
  const hide = () => setTip(null);
  return [
    tip,
    { onMouseOver: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onClick: hide },
  ] as const;
}

export function MenuTip({ tip }: { tip: Tip | null }) {
  if (!tip) return null;
  return (
    <span
      aria-hidden
      style={{ top: tip.top, left: tip.left }}
      className={`status-in pointer-events-none fixed z-50 max-w-80 rounded-control bg-deep px-3 py-1.5 text-sm font-semibold text-white shadow-raised max-lg:hidden ${tip.isAbove ? "-translate-y-full" : "-translate-y-1/2"}`}
    >
      <span className="block wrap-anywhere">{tip.text}</span>
      {tip.more && <span className="block font-normal text-sky wrap-anywhere">{tip.more}</span>}
    </span>
  );
}
